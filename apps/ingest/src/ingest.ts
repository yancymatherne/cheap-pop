/**
 * The ingest command: import an export, rebuild `data/`, check it, and publish it.
 *
 * 1. Import the export into the local store (which only grows).
 * 2. Give new senders a player with a stand-in name in `aliases.yaml`.
 * 3. Re-parse every stored message with every game. Overlapping claims stop here.
 * 4. Build `data/` in a temporary folder, validate it and leak-check it, then copy it
 *    into the repo. A leak never reaches the repo's `data/`.
 * 5. Print a summary. Unless `dryRun`, commit `data/` (and nothing else) and push it to
 *    `main` after confirmation.
 *
 * A dry run works on copies of the store and `aliases.yaml`, so it changes only `data/`.
 *
 * @see docs/research/01-overview-and-requirements.md
 */
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { dayOf } from "@cheap-pop/core";
import { games as registered, type GameDef } from "@cheap-pop/games";
import { gameResultsFileSchema, parseDataFileName } from "@cheap-pop/schema";
import { loadAliases } from "./aliases/aliases";
import { readExport } from "./export/read";
import { runGit } from "./git";
import { filesToScan, formatFindings, leakRules, privateNames, scanFiles } from "./leak/scan";
import { parseMessages } from "./parse/pipeline";
import { buildData, writeData, type DataFiles } from "./publish/build";
import { localDataDir, resolveAliasesPath, resolveStorePath } from "./store/path";
import { distinctMessages } from "./store/distinct";
import { openStore, type StoredMessage } from "./store/store";

export interface IngestOptions {
  /** The repo root; `data/` is written inside it. */
  root: string;
  /** Path to the WhatsApp export. */
  exportFile: string;
  /** The exporting phone's time zone, for reading the export's timestamps. */
  timeZone: string;
  /** Stop after writing `data/`: no commit, no push. */
  dryRun?: boolean;
  /** Commit and push without asking. */
  yes?: boolean;
  /** The branch to publish to. */
  branch?: string;
  storePath?: string;
  aliasesPath?: string;
  /** Folder of raw exports whose mentions the leak check looks for. */
  exportsDir?: string;
  games?: readonly GameDef[];
  /** Asks a yes/no question. Without one, publishing needs `yes`. */
  confirm?: (question: string) => Promise<boolean>;
  log?: (line: string) => void;
}

/** What one run did. */
export interface IngestOutcome {
  status: "published" | "dry-run" | "unchanged" | "declined" | "failed";
  /** Why it failed, when it did. */
  reason?: string;
}

/** Result keys (`game|puzzle|player`) in the `data/game-results-<year>.json` files on disk now. */
/** Whether `path` is a data file that `writeData` replaces or removes: `data/<data file name>`. */
function isReplacedDataFile(root: string, path: string): boolean {
  const [dir, name, ...rest] = relative(root, path).split(/[\\/]/);
  return (
    dir === "data" && rest.length === 0 && name !== undefined && parseDataFileName(name) !== null
  );
}

/** Each game's first poster, as published (ADR-009): who and the puzzle date, never a time. */
function firstPostSummary(manifest: DataFiles["manifest"]): string[] {
  const names = new Map(manifest.players.map((player) => [player.id, player.name]));
  return manifest.games.flatMap((game) =>
    game.firstPost
      ? [`First post     ${game.id}: ${names.get(game.firstPost.player)}, ${game.firstPost.date}`]
      : [],
  );
}

/**
 * Each player's new results, by game: one line per player, players and games by name, or
 * "none".
 */
function newByPlayerSummary(
  fresh: readonly { game: string; player: string }[],
  manifest: DataFiles["manifest"],
): string[] {
  const names = new Map(manifest.players.map((player) => [player.id, player.name]));
  const lines = [...Map.groupBy(fresh, (r) => names.get(r.player) ?? r.player)]
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([name, results]) => {
      const games = [...Map.groupBy(results, (r) => r.game)]
        .toSorted(([a], [b]) => a.localeCompare(b))
        .map(([game, ofGame]) => `${game} ${ofGame.length}`);
      return `${name}: ${results.length} (${games.join(", ")})`;
    });
  return lines.length === 0
    ? ["New by player  none"]
    : lines.map((line, i) => `${i === 0 ? "New by player " : "              "} ${line}`);
}

/** Chat days, and the chat messages and media in them. */
function chatSummary(days: readonly { messages: number; media: number }[]): string {
  const messages = days.reduce((n, d) => n + d.messages, 0);
  const media = days.reduce((n, d) => n + d.media, 0);
  return `Chat days      ${days.length}, ${messages} messages, ${media} media`;
}

/** Messages sent, repeats included. */
const sent = (list: readonly StoredMessage[]) => list.reduce((n, m) => n + m.occurrences, 0);

/**
 * Result keys in the game-results files committed at HEAD: what is already published (a
 * publish requires HEAD to equal origin). Files on disk are not used, so a dry run does
 * not make the next run's results look old.
 */
function publishedResultKeys(git: (...args: string[]) => string): Set<string> {
  const keys = new Set<string>();
  const names = git("ls-tree", "--name-only", "HEAD", "data/").split("\n");
  for (const path of names) {
    if (parseDataFileName(path.replace(/^data\//, ""))?.kind !== "game-results") continue;
    const file = gameResultsFileSchema.safeParse(JSON.parse(git("show", `HEAD:${path}`)));
    for (const r of file.success ? file.data.results : []) {
      keys.add(`${r.game}|${r.puzzle}|${r.player}`);
    }
  }
  return keys;
}

/**
 * Lines for published results that this run no longer has, per game. Every ingest
 * re-parses the whole store, so a parser change can take results away: say so.
 */
function removedSummary(
  before: ReadonlySet<string>,
  results: readonly { game: string; puzzle: string; player: string }[],
): string[] {
  const now = new Set(results.map((r) => `${r.game}|${r.puzzle}|${r.player}`));
  const removed = Map.groupBy(
    [...before].filter((key) => !now.has(key)),
    (key) => key.split("|")[0] ?? "",
  );
  return [...removed].map(
    ([game, keys]) => `Removed        ${game}: ${keys.length} published before, gone now`,
  );
}

/**
 * Runs the ingest. Expected failures are reported and returned, not thrown.
 *
 * A dry run imports into a copy of the store and adds senders to a copy of `aliases.yaml`,
 * so a mistaken dry run (a wrong `--tz`, say) leaves nothing behind for the next run.
 */
export async function ingest(options: IngestOptions): Promise<IngestOutcome> {
  const storePath = options.storePath ?? resolveStorePath();
  const aliasesPath = options.aliasesPath ?? resolveAliasesPath();
  if (options.dryRun !== true) {
    return ingestWith({ ...options, storePath, aliasesPath }, aliasesPath);
  }

  const scratch = mkdtempSync(join(tmpdir(), "cheap-pop-dry-run-"));
  try {
    const copy = (path: string, name: string) => {
      const target = join(scratch, name);
      if (existsSync(path)) copyFileSync(path, target);
      return target;
    };
    return await ingestWith(
      {
        ...options,
        storePath: copy(storePath, "raw.sqlite"),
        aliasesPath: copy(aliasesPath, "aliases.yaml"),
      },
      aliasesPath,
    );
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

/** The ingest itself, on the store and aliases `options` names. */
async function ingestWith(
  options: IngestOptions & { storePath: string; aliasesPath: string },
  /** The owner's `aliases.yaml`, which a dry run's copy stands in for. */
  ownAliasesPath: string,
): Promise<IngestOutcome> {
  const log = options.log ?? console.log;
  const fail = (reason: string): IngestOutcome => {
    log(`\n✗ ${reason}`);
    return { status: "failed", reason };
  };
  const git = (...args: string[]) => runGit(options.root, ...args).trim();
  const branch = options.branch ?? "main";
  const dataDir = join(options.root, "data");

  // Publishing commits on top of whatever is staged, so check that first.
  if (!options.dryRun) {
    if (git("rev-parse", "--abbrev-ref", "HEAD") !== branch) {
      return fail(`Switch to ${branch} to publish, or use --dry-run.`);
    }
    if (git("diff", "--cached", "--name-only") !== "") {
      return fail(
        "Other changes are staged. Commit or unstage them first: only data/ is published.",
      );
    }
    try {
      git("fetch", "--quiet", "origin", branch);
    } catch {
      return fail("Could not reach origin. Check the connection and run again.");
    }
    if (git("rev-list", "--count", `HEAD..origin/${branch}`) !== "0") {
      return fail(`${branch} is behind origin. Pull first.`);
    }
    // Pushing HEAD would publish these too, without a pull request or CI.
    const ahead = git("rev-list", "--count", `origin/${branch}..HEAD`);
    if (ahead !== "0") {
      return fail(
        `${branch} has ${ahead} commit(s) that are not on origin. Publish only on top of origin: ` +
          "move them to a branch and open a pull request, then run again.",
      );
    }
  }

  // 1. Import.
  const read = readExport(readFileSync(options.exportFile, "utf8"), {
    timeZone: options.timeZone,
  });
  const store = openStore(options.storePath);
  let files: DataFiles;
  let newPlayers: string[];
  let summary: string[];
  try {
    const stored = store.messages();
    const imported = store.importExport(options.exportFile, read);
    const rows = store.messages();

    // 2. Players for new senders, then each message once (see distinctMessages).
    const { aliasesPath } = options;
    const aliases = loadAliases(aliasesPath);
    newPlayers = aliases
      .addUnknownSenders(rows.map((m) => m.sender))
      .map((p) => `${p.name} (${p.id})`);
    aliases.save();
    const playerOf = (sender: string) => aliases.resolve(sender);
    const messages = distinctMessages(rows, playerOf);
    const added = sent(messages) - sent(distinctMessages(stored, playerOf));

    // 3. Parse.
    const gameList = options.games ?? registered;
    const run = parseMessages(messages, gameList);
    if (run.overlaps.length > 0) {
      const lines = run.overlaps.map((o) => `  message ${o.messageId}: ${o.games.join(" and ")}`);
      return fail(
        `Two games claimed the same text, so a result would be counted twice. Fix the parser, then re-run.\n${lines.join("\n")}`,
      );
    }

    // 4. Build, then check in a temporary folder before touching the repo.
    files = buildData({ messages, run, aliases, games: gameList });
    const staging = mkdtempSync(join(tmpdir(), "cheap-pop-data-"));
    try {
      writeData(join(staging, "data"), files);
      const names = privateNames({
        aliasesPath,
        storePath: options.storePath,
        exportsDir: options.exportsDir ?? join(localDataDir(), "exports"),
        exportFiles: [options.exportFile],
      });
      const rules = leakRules(names);
      const findings = [
        ...scanFiles(staging, filesToScan(staging), rules),
        // The repo too, except the data files the build replaces or removes (writeData
        // does both), so renaming a player can publish over the file with their old name.
        ...scanFiles(
          options.root,
          filesToScan(options.root).filter((path) => !isReplacedDataFile(options.root, path)),
          rules,
        ),
      ];
      if (findings.length > 0) {
        return fail(`Leak check failed; data/ was not changed.\n${formatFindings(findings)}`);
      }
      summary = [`Leak check     passed (${names.length} private names)`];
    } finally {
      rmSync(staging, { recursive: true, force: true });
    }

    const before = publishedResultKeys(git);
    writeData(dataDir, files);

    // 5. Summary.
    const all = [...files.gameResults.values()].flatMap((f) => f.results);
    const perGame = Map.groupBy(all, (r) => r.game);
    const fresh = all.filter((r) => !before.has(`${r.game}|${r.puzzle}|${r.player}`));
    const freshPerGame = Map.groupBy(fresh, (r) => r.game);
    summary = [
      "",
      `Imported       ${imported.read} messages, ${added} new (${sent(messages)} in all)`,
      `Players        ${files.manifest.players.length}` +
        (newPlayers.length > 0 ? `, new: ${newPlayers.join(", ")}` : ", none new"),
      ...(newPlayers.length > 0
        ? [
            options.dryRun === true
              ? `               A real run adds them to ${ownAliasesPath}`
              : `               Rename them in ${ownAliasesPath}`,
          ]
        : []),
      ...[...perGame].map(
        ([game, results]) =>
          `Results        ${game}: ${results.length}, ${freshPerGame.get(game)?.length ?? 0} new`,
      ),
      ...(perGame.size > 0 ? newByPlayerSummary(fresh, files.manifest) : []),
      ...removedSummary(before, all),
      ...(perGame.size === 0 ? ["Results        none"] : []),
      ...firstPostSummary(files.manifest),
      chatSummary([...files.chatStats.values()].flatMap((f) => f.days)),
      `Unplaced       ${run.unplaced.length === 0 ? "none" : run.unplaced.map((u) => `message ${u.messageId} (${u.game} ${u.share.raw}: ${u.reason})`).join(", ")}`,
      ...summary,
    ];
  } finally {
    store.close();
  }

  const changed = git("status", "--porcelain", "--", "data");
  log(
    [
      ...summary,
      `data/ changes  ${
        changed === ""
          ? "none"
          : changed
              .split("\n")
              // Porcelain lines are `XY path`; git() trims the first line's leading space.
              .map((l) => l.replace(/^\s*\S+\s+/, ""))
              .join(", ")
      }`,
    ].join("\n"),
  );

  if (options.dryRun) {
    log(
      "\nDry run: data/ is written but not committed; the store and aliases are unchanged.\n" +
        "`pnpm dev` shows it locally. `git restore data && git clean -fdq data` undoes it.",
    );
    return { status: "dry-run" };
  }
  if (changed === "") {
    log("\nNothing new to publish.");
    return { status: "unchanged" };
  }
  const go =
    options.yes === true ||
    (options.confirm ? await options.confirm(`Commit and push data/ to ${branch}?`) : false);
  if (!go) {
    log("\nNot published. data/ is written but not committed.");
    return { status: "declined" };
  }

  git("add", "--all", "--", "data");
  const staged = git("diff", "--cached", "--name-only").split("\n");
  if (staged.some((path) => !path.startsWith("data/"))) {
    git("reset", "--quiet");
    return fail("Something outside data/ was staged; nothing was committed.");
  }
  const total = [...files.gameResults.values()].reduce((n, f) => n + f.results.length, 0);
  try {
    git(
      "commit",
      "--quiet",
      "-m",
      `Update data: ${total} results, through ${dayOf(files.manifest.lastUpdated)}`,
    );
  } catch (error) {
    // Unstage data/ so a failed commit leaves the index as it was.
    git("reset", "--quiet", "--", "data");
    const said = String(Object(error).stderr ?? "").trim();
    return fail(
      `The commit failed, so data/ was unstaged. data/ is written; run again.${said ? `\n${said}` : ""}`,
    );
  }
  try {
    git("push", "--quiet", "origin", `HEAD:${branch}`);
  } catch (error) {
    // Undo the commit so the next run sees data/ as changed and publishes it.
    git("reset", "--quiet", "HEAD~1");
    const said = String(Object(error).stderr ?? "").trim();
    return fail(
      `The push failed, so the commit was undone. data/ is written; run again.${said ? `\n${said}` : ""}`,
    );
  }
  log(`\nPublished: ${git("log", "--oneline", "-1")}`);
  return { status: "published" };
}
