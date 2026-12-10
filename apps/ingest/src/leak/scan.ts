/**
 * The leak check: scans what gets published, and the test fixtures, for personal details.
 *
 * Pattern rules (phone numbers, mentions, hashes) need nothing private and run in CI.
 * Locally the scan also looks for every sender in `aliases.yaml` and the message store,
 * and every name mentioned in the store, except the names chosen for publishing.
 *
 * @see docs/research/02-data-pipeline-and-privacy.md
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { loadAliases } from "../aliases/aliases";
import { mask } from "../export/inspect";
import { openStore } from "../store/store";
import { localDataDir, resolveAliasesPath, resolveStorePath } from "../store/path";
import { MENTION_WRAPPED, PATTERN_RULES, nameRule, type LeakRule } from "./patterns";

/** One match. Its text is masked, so a report never repeats what it found. */
export interface Finding {
  file: string;
  line: number;
  rule: string;
  masked: string;
}

/** Thrown to stop publishing when the scan finds something. */
export class LeakError extends Error {
  readonly findings: Finding[];

  constructor(findings: Finding[]) {
    super(`Leak check failed with ${findings.length} finding(s):\n${formatFindings(findings)}`);
    this.name = "LeakError";
    this.findings = findings;
  }
}

/** Shorter names would match ordinary words; the mention rule covers how they leak. */
const MIN_NAME_LENGTH = 3;

/**
 * Whether the check covers a file, by its path from the repo root: anything in `data/`,
 * and anything in a `fixtures`, `sample-data` or `__snapshots__` folder under
 * `apps/*\/src` or `packages/*\/src`.
 */
export function isScanned(path: string): boolean {
  const posix = path.split(sep).join("/");
  if (posix.endsWith(".gitkeep") || posix.includes("/node_modules/")) return false;
  return (
    posix.startsWith("data/") ||
    /^(?:apps|packages)\/[^/]+\/src\/(?:.+\/)?(?:fixtures|sample-data|__snapshots__)\//.test(posix)
  );
}

function filesUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map((entry) => join(dir, entry))
    .filter((path) => statSync(path).isFile());
}

/** Every file on disk the check covers (see {@link isScanned}). */
export function filesToScan(root: string): string[] {
  const dirs = [join(root, "data")];
  for (const group of ["apps", "packages"]) {
    for (const pkg of existsSync(join(root, group)) ? readdirSync(join(root, group)) : []) {
      dirs.push(join(root, group, pkg, "src"));
    }
  }
  return dirs
    .flatMap((dir) => filesUnder(dir))
    .filter((path) => isScanned(relative(root, path)))
    .toSorted();
}

/** Scans one text against the rules. */
export function scanText(text: string, rules: LeakRule[], file = ""): Finding[] {
  const findings: Finding[] = [];
  const lines = text.split(/\r\n|\n|\r/);
  lines.forEach((line, index) => {
    for (const rule of rules) {
      for (const match of line.matchAll(rule.pattern)) {
        if (rule.allow?.(match[0])) continue;
        findings.push({ file, line: index + 1, rule: rule.id, masked: mask(match[0]) });
      }
    }
  });
  return findings;
}

/** Scans files, reporting paths relative to `root`. */
export function scanFiles(root: string, files: string[], rules: LeakRule[]): Finding[] {
  return files.flatMap((path) => scanText(readFileSync(path, "utf8"), rules, relative(root, path)));
}

/**
 * Scans what the next commit would hold: the staged version of every covered file, not
 * the copy on disk. A leak that is staged and then fixed only on disk is still caught,
 * and a file staged for deletion is not scanned. Used by the pre-commit hook.
 */
export function scanStaged(root: string, rules: LeakRule[]): Finding[] {
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return git("ls-files", "-z")
    .split("\0")
    .filter((path) => path !== "" && isScanned(path))
    .flatMap((path) => scanText(git("show", `:${path}`), rules, path));
}

/**
 * The private names to look for: every sender in `aliases.yaml` and the store, and every
 * name mentioned in the raw exports in `~/.cheap-pop/exports`, without a leading `~`.
 * Mentions are read from the exports because the store drops the invisible marks that
 * show where a mentioned name ends. Names chosen for publishing (a
 * player's name and slugs) are left out, and so are names too short to scan for.
 * Missing files mean no names; nothing is created.
 */
export function privateNames(
  options: { aliasesPath?: string; storePath?: string; exportsDir?: string } = {},
): string[] {
  const names = new Set<string>();
  const published = new Set<string>();

  const aliasesPath = options.aliasesPath ?? resolveAliasesPath();
  if (existsSync(aliasesPath)) {
    for (const player of loadAliases(aliasesPath).players()) {
      for (const sender of player.senders) names.add(sender);
      published.add(player.name.toLowerCase());
      for (const slug of player.slugs) published.add(slug.toLowerCase());
    }
  }

  const storePath = options.storePath ?? resolveStorePath();
  if (existsSync(storePath)) {
    const store = openStore(storePath);
    try {
      for (const message of store.messages()) names.add(message.sender);
    } finally {
      store.close();
    }
  }

  const exportsDir = options.exportsDir ?? join(localDataDir(), "exports");
  for (const file of filesUnder(exportsDir).filter((path) => path.endsWith(".txt"))) {
    for (const mention of readFileSync(file, "utf8").match(MENTION_WRAPPED) ?? []) {
      // "@", an opening mark, the name, a closing mark.
      names.add(mention.slice(2, -1));
    }
  }

  return [...names]
    .map((name) => name.replace(/^~\s*/, "").trim())
    .filter((name) => name.length >= MIN_NAME_LENGTH && !published.has(name.toLowerCase()))
    .toSorted();
}

/** Every rule: the pattern rules, and one per private name. */
export function leakRules(names: string[] = []): LeakRule[] {
  return [...PATTERN_RULES, ...names.map((name) => nameRule(name))];
}

/**
 * Runs the full check and throws if anything is found. Publishing calls this before it
 * writes or commits anything.
 *
 * @throws {LeakError} Listing every finding, masked.
 */
export function assertNoLeaks(root: string, names = privateNames()): void {
  const findings = scanFiles(root, filesToScan(root), leakRules(names));
  if (findings.length > 0) throw new LeakError(findings);
}

export function formatFindings(findings: Finding[]): string {
  return findings.map((f) => `  ${f.file}:${f.line}  ${f.rule}  ${f.masked}`).join("\n");
}
