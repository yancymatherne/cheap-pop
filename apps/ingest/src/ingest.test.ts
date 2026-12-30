import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineGame, games, getGame } from "@cheap-pop/games";
import { chatStatsFileSchema, gameResultsFileSchema } from "@cheap-pop/schema";
import { describe, expect, test } from "vitest";
import { loadAliases } from "./aliases/aliases";
import { ingest, type IngestOptions } from "./ingest";

const EXPORT = join(import.meta.dirname, "fixtures", "exports", "android-us.txt");

function git(cwd: string, ...args: string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

/** A repo on `main` with one commit, pushed to a bare "origin", and a separate local home. */
function setup() {
  const base = mkdtempSync(join(tmpdir(), "ingest-"));
  const origin = join(base, "origin.git");
  const root = join(base, "repo");
  const home = join(base, "home");
  mkdirSync(home);
  git(base, "init", "-q", "--bare", "-b", "main", origin);
  git(base, "init", "-q", "-b", "main", root);
  git(root, "config", "user.email", "test@example.com");
  git(root, "config", "user.name", "Test");
  mkdirSync(join(root, "data"));
  writeFileSync(join(root, "data", ".gitkeep"), "");
  writeFileSync(join(root, "README.md"), "test\n");
  git(root, "add", ".");
  git(root, "commit", "-q", "-m", "init");
  git(root, "remote", "add", "origin", origin);
  git(root, "push", "-q", "-u", "origin", "main");

  const lines: string[] = [];
  const options = (extra: Partial<IngestOptions> = {}): IngestOptions => ({
    root,
    exportFile: EXPORT,
    timeZone: "America/Chicago",
    storePath: join(home, "raw.sqlite"),
    aliasesPath: join(home, "aliases.yaml"),
    exportsDir: join(home, "exports"),
    log: (line) => lines.push(line),
    ...extra,
  });
  return { root, origin, home, lines, options, output: () => lines.join("\n") };
}

// These tests run real git commands and pushes; a slow CI runner once took 26s for the file.
describe("ingest", { timeout: 30_000 }, () => {
  test("--dry-run writes only data/, prints a summary, and commits nothing", async () => {
    const { root, home, options, output } = setup();

    expect(await ingest(options({ dryRun: true }))).toEqual({ status: "dry-run" });
    expect(git(root, "log", "--oneline").split("\n")).toHaveLength(1);
    expect(git(root, "status", "--porcelain")).toBe(
      "?? data/chat-stats-2026.json\n?? data/game-results-2026.json\n?? data/manifest.json",
    );
    expect(existsSync(join(home, "aliases.yaml"))).toBe(false);
    expect(existsSync(join(home, "raw.sqlite"))).toBe(false);
    expect(output()).toMatch(/Imported {7}\d+ messages, \d+ new/);
    expect(output()).toMatch(/Players {8}4, new: /);
    expect(output()).toContain(`A real run adds them to ${join(home, "aliases.yaml")}`);
    expect(output()).toContain("Results        geosports: 3, 3 new");
    expect(output()).toContain("Results        connections: 1, 1 new");
    expect(output()).toMatch(/New by player  [^\n]+: \d+ \([^)]+\)\n {15}[^\n]+: \d+ \([^)]+\)/);
    // Counted by hand from the fixture, on Pacific days: Dec 5 Dave 1, Mel 1 + 1 media,
    // Priya 1, Sam 3 (two "lol" and the shares with commentary); Dec 13 Dave 1, Priya 1 media.
    // Dave's and Mel's plain shares are not chat.
    expect(output()).toContain("Chat days      6, 7 messages, 2 media");
    expect(output()).toContain("Leak check     passed");
    expect(output()).toContain("Dry run");
    expect(output()).toContain("git restore data && git clean -fdq data");
    expect(output()).toContain(
      "data/ changes  data/chat-stats-2026.json, data/game-results-2026.json, data/manifest.json",
    );
  });

  test("--dry-run leaves the store and aliases.yaml byte for byte as they were", async () => {
    const { home, options } = setup();
    await ingest(options({ yes: true }));
    const files = () =>
      ["raw.sqlite", "aliases.yaml"].map((name) => readFileSync(join(home, name)));
    const before = files();

    // A later export with new messages and a wrong zone: a real run would store both.
    const later = join(import.meta.dirname, "fixtures", "exports", "android-later.txt");
    await ingest(options({ dryRun: true, exportFile: later, timeZone: "Asia/Tokyo" }));

    expect(files()).toEqual(before);
  });

  test("an overlapping export from a phone with renamed contacts and an edit adds only what is new", async () => {
    const { root, home, options, output, lines } = setup();
    const chat = () => readFileSync(join(root, "data", "chat-stats-2026.json"), "utf8");
    await ingest(options({ yes: true }));
    const before = chatStatsFileSchema.parse(JSON.parse(chat())).days;
    // The owner says the new phone's "Mel Jones" is Mel, as the summary asks.
    const aliases = join(home, "aliases.yaml");
    writeFileSync(
      aliases,
      readFileSync(aliases, "utf8").replace("- Mel\n", "- Mel\n      - Mel Jones\n"),
    );
    lines.length = 0;

    const renamed = join(import.meta.dirname, "fixtures", "exports", "android-renamed.txt");
    expect(await ingest(options({ dryRun: true, exportFile: renamed }))).toEqual({
      status: "dry-run",
    });

    expect(output()).toContain("Imported       12 messages, 1 new");
    expect(output()).toContain("none new");
    const after = chatStatsFileSchema.parse(JSON.parse(chat())).days;
    expect(after.filter((day) => day.date !== "2026-12-15")).toEqual(before);
    expect(after.filter((day) => day.date === "2026-12-15")).toMatchObject([
      { messages: 1, media: 0 },
    ]);
  });

  test("a repost and a correction keep the first post, and a forwarded result is nobody's", async () => {
    const { root, home, options } = setup();
    const reposts = join(import.meta.dirname, "fixtures", "exports", "android-reposts.txt");

    await ingest(options({ yes: true, exportFile: reposts }));

    const aliases = loadAliases(join(home, "aliases.yaml"));
    const file = readFileSync(join(root, "data", "game-results-2026.json"), "utf8");
    const { results } = gameResultsFileSchema.parse(JSON.parse(file));
    const raw = new Map(results.map((result) => [result.player, result.raw]));
    expect(raw).toEqual(
      new Map([
        [aliases.resolve("Dave"), "693 / 1,000"],
        [aliases.resolve("Priya"), "512 / 1,000"],
      ]),
    );
  });

  test("counts results as new against what is committed, not an earlier dry run", async () => {
    const { options, lines, output } = setup();

    await ingest(options({ dryRun: true }));
    lines.length = 0;
    await ingest(options({ dryRun: true }));

    expect(output()).toContain("Results        geosports: 3, 3 new");
  });

  test("publishes only data/, then has nothing new on a second run", async () => {
    const { root, origin, options, output } = setup();
    writeFileSync(join(root, "notes.txt"), "not for publishing\n");

    expect(await ingest(options({ yes: true }))).toEqual({ status: "published" });
    expect(git(root, "show", "--name-only", "--format=", "HEAD").split("\n").toSorted()).toEqual([
      "data/chat-stats-2026.json",
      "data/game-results-2026.json",
      "data/manifest.json",
    ]);
    expect(git(origin, "log", "--oneline", "-1", "main")).toContain("Update data: 5 results");
    expect(git(root, "status", "--porcelain")).toBe("?? notes.txt");

    expect(await ingest(options({ yes: true }))).toEqual({ status: "unchanged" });
    expect(output()).toContain("Results        geosports: 3, 0 new");
    expect(output()).toContain("New by player  none");
  });

  test("says when published results are gone, as when a parser stops reading them", async () => {
    const { options, output } = setup();
    await ingest(options({ yes: true }));

    await ingest(options({ dryRun: true, games: games.filter((g) => g.id !== "geosports") }));

    expect(output()).toContain("Removed        geosports: 3 published before, gone now");
    expect(output()).not.toContain("Removed        connections");
  });

  test("asks before publishing, and a no leaves data/ uncommitted", async () => {
    const { root, options } = setup();
    const questions: string[] = [];

    const outcome = await ingest(
      options({
        confirm: async (question) => {
          questions.push(question);
          return false;
        },
      }),
    );

    expect(outcome).toEqual({ status: "declined" });
    expect(questions).toEqual(["Commit and push data/ to main?"]);
    expect(git(root, "log", "--oneline")).not.toContain("Update data");
  });

  test("refuses to publish on top of other staged changes", async () => {
    const { root, options } = setup();
    writeFileSync(join(root, "README.md"), "changed\n");
    git(root, "add", "README.md");

    const outcome = await ingest(options({ yes: true }));

    expect(outcome.status).toBe("failed");
    expect(outcome.reason).toContain("Other changes are staged");
  });

  test("refuses to publish when main has commits that are not on origin", async () => {
    const { root, origin, options } = setup();
    writeFileSync(join(root, "wip.txt"), "work in progress\n");
    git(root, "add", "wip.txt");
    git(root, "commit", "-q", "-m", "local wip");

    expect(await ingest(options({ yes: true }))).toMatchObject({
      status: "failed",
      reason: expect.stringContaining("1 commit(s) that are not on origin"),
    });
    expect(git(origin, "log", "--oneline", "main").split("\n")).toHaveLength(1);
  });

  test("a failed push undoes the commit, and the next run publishes", async () => {
    const { root, origin, options } = setup();
    const hook = join(origin, "hooks", "pre-receive");
    writeFileSync(hook, "#!/bin/sh\nexit 1\n", { mode: 0o755 });

    expect(await ingest(options({ yes: true }))).toMatchObject({
      status: "failed",
      reason: expect.stringContaining("The push failed"),
    });
    expect(git(root, "log", "--oneline").split("\n")).toHaveLength(1);

    writeFileSync(hook, "#!/bin/sh\nexit 0\n", { mode: 0o755 });
    expect(await ingest(options({ yes: true }))).toEqual({ status: "published" });
    expect(git(origin, "log", "--oneline", "-1", "main")).toContain("Update data");
  });

  test("a failed commit leaves nothing staged, and the next run publishes", async () => {
    const { root, origin, options } = setup();
    const hook = join(root, ".git", "hooks", "pre-commit");
    writeFileSync(hook, "#!/bin/sh\nexit 1\n", { mode: 0o755 });

    expect(await ingest(options({ yes: true }))).toMatchObject({
      status: "failed",
      reason: expect.stringContaining("The commit failed"),
    });
    expect(git(root, "diff", "--cached", "--name-only")).toBe("");

    writeFileSync(hook, "#!/bin/sh\nexit 0\n", { mode: 0o755 });
    expect(await ingest(options({ yes: true }))).toEqual({ status: "published" });
    expect(git(origin, "log", "--oneline", "-1", "main")).toContain("Update data");
  });

  test("refuses to publish from another branch", async () => {
    const { root, options } = setup();
    git(root, "checkout", "-q", "-b", "feature");

    expect((await ingest(options({ yes: true }))).reason).toContain("Switch to main");
  });

  test("stops before writing data/ when two games claim the same text", async () => {
    const { root, options } = setup();
    const greedy = defineGame({
      id: "greedy",
      name: "Greedy",
      icon: "🎲",
      url: "https://example.com",
      tags: [],
      puzzle: { kind: "dated" },
      better: "higher",
      parse: (text) =>
        [...text.matchAll(/^\d+ \/ 1,000$/gm)].map((m) => ({
          start: m.index,
          end: m.index + m[0].length,
          puzzle: { month: 12, day: 5 },
          raw: m[0],
          solved: true,
          perfect: false,
        })),
      points: { version: 1, of: () => 0 },
      score: { label: "score", of: () => undefined },
    });

    const outcome = await ingest(options({ dryRun: true, games: [...games, greedy] }));

    expect(outcome.status).toBe("failed");
    expect(outcome.reason).toContain("geosports and greedy");
    expect(git(root, "status", "--porcelain")).toBe("");
  });

  test("stops before changing data/ when the built files would leak", async () => {
    const { root, options } = setup();
    // A broken game that copies a phone number into the published score.
    const geosports = getGame("geosports")!;
    const leaky = defineGame({
      ...geosports,
      parse: (text) =>
        geosports.parse(text).map((share) => Object.assign(share, { raw: "+44 20 7946 0123" })), // leak-check: fake
    });

    const outcome = await ingest(options({ dryRun: true, games: [leaky] }));

    expect(outcome.status).toBe("failed");
    expect(outcome.reason).toContain("Leak check failed; data/ was not changed");
    expect(outcome.reason).toContain("data/game-results-2026.json:");
    expect(outcome.reason).not.toContain("7946");
    expect(git(root, "status", "--porcelain")).toBe("");
  });

  test("also checks files already in data/ that the build would not replace", async () => {
    const { root, home, options } = setup();
    mkdirSync(join(home, "exports"));
    writeFileSync(
      join(home, "exports", "chat.txt"),
      "12/5/26, 9:16 AM - Mel: hi @\u2068~Priya Shah\u2069",
    );
    writeFileSync(join(root, "data", "notes.json"), '{"note": "Priya Shah"}');

    const outcome = await ingest(options({ dryRun: true }));

    expect(outcome.reason).toContain("data/notes.json:1  private-name");
  });

  test("finds names mentioned in the export being ingested, even outside ~/.cheap-pop", async () => {
    const { root, options } = setup();
    const exportFile = join(mkdtempSync(join(tmpdir(), "export-")), "chat.txt");
    writeFileSync(
      exportFile,
      `${readFileSync(EXPORT, "utf8")}12/5/26, 9:20 AM - Mel: hi @\u2068~Robin Hale\u2069\n`,
    );
    writeFileSync(join(root, "data", "notes.json"), '{"note": "Robin Hale"}');

    const outcome = await ingest(options({ dryRun: true, exportFile }));

    expect(outcome.reason).toContain("data/notes.json:1  private-name  aaaaa aaaa");
  });

  test("publishes over a data file that holds a name which is now private", async () => {
    const { root, home, options } = setup();
    // The last publish used a name that has since become private (it is now mentioned).
    mkdirSync(join(home, "exports"));
    writeFileSync(
      join(home, "exports", "chat.txt"),
      "12/5/26, 9:16 AM - Mel: hi @\u2068~Priya Shah\u2069",
    );
    writeFileSync(join(root, "data", "manifest.json"), '{"name": "Priya Shah"}');

    expect(await ingest(options({ dryRun: true }))).toEqual({ status: "dry-run" });
    expect(readFileSync(join(root, "data", "manifest.json"), "utf8")).not.toContain("Priya Shah");
  });
});
