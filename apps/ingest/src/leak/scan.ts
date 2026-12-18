/**
 * The leak check: scans every text file in the repo for personal details.
 *
 * Pattern rules (phone numbers, mentions, hashes) need nothing private and run in CI.
 * Locally the scan also looks for every sender in `aliases.yaml` and the message store,
 * and every name mentioned in the store, except the names chosen for publishing.
 *
 * @see docs/research/02-data-pipeline-and-privacy.md
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative, sep } from "node:path";
import { loadAliases } from "../aliases/aliases";
import { mask } from "../export/inspect";
import { openStore } from "../store/store";
import { localDataDir, resolveAliasesPath, resolveStorePath } from "../store/path";
import { MENTION_WRAPPED, PATTERN_RULES, nameRule, type LeakRule } from "./patterns";

/**
 * Marks a line whose phone-shaped text, mention or hash is a deliberate fake, such as
 * the leak check's own tests, or public, such as an action's commit SHA. The pattern
 * rules skip that line; name rules still run.
 */
export const FAKE_MARKER = "leak-check: fake";
const patternRules = new Set(PATTERN_RULES);

/** One match. Its text is masked, so a report never repeats what it found. */
export interface Finding {
  file: string;
  line: number;
  rule: string;
  masked: string;
}

/** Shorter names would match ordinary words; the mention rule covers how they leak. */
const MIN_NAME_LENGTH = 3;

/**
 * Files that are numbers by nature, so the phone rule would only find noise: the design
 * mockups, stylesheets and the lockfile. They hold no chat data.
 */
const NUMBERS_BY_NATURE = [/^docs\/design\//, /\.css$/, /^pnpm-lock\.yaml$/];

/** Whether a file is numbers by nature: only the name rule applies to it. */
function isNumbersByNature(path: string): boolean {
  const posix = path.split(sep).join("/");
  return NUMBERS_BY_NATURE.some((pattern) => pattern.test(posix));
}

/**
 * Whether the check covers a file, by its path from the repo root: every file except a
 * placeholder named exactly `.gitkeep` and anything in `node_modules`. Files that are
 * numbers by nature are covered by the name rule only. Binary files are skipped when read
 * (see {@link isText}).
 */
export function isScanned(path: string): boolean {
  const posix = path.split(sep).join("/");
  return basename(posix) !== ".gitkeep" && !posix.split("/").includes("node_modules");
}

/** Whether content is text: binary files (images, fonts) hold a NUL byte early on. */
function isText(content: string): boolean {
  return !content.slice(0, 8000).includes("\0");
}

function filesUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map((entry) => join(dir, entry))
    .filter((path) => statSync(path).isFile());
}

/**
 * Every text file the check covers (see {@link isScanned}). In a git repo these are the
 * files git tracks or would track (new files that are not ignored); elsewhere, such as
 * ingest's staging folder, every file under `root`.
 */
export function filesToScan(root: string): string[] {
  const paths = existsSync(join(root, ".git"))
    ? execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
      })
        .split("\0")
        .filter((path) => path !== "")
        .map((path) => join(root, path))
    : filesUnder(root);
  return paths
    .filter((path) => isScanned(relative(root, path)))
    .filter(
      (path) => existsSync(path) && statSync(path).isFile() && isText(readFileSync(path, "utf8")),
    )
    .toSorted();
}

/**
 * Scans one text against the rules. Each line is NFKC-normalized first, so no-break
 * spaces, full-width digits and decomposed accents match the rules like their plain forms.
 */
export function scanText(text: string, allRules: LeakRule[], file = ""): Finding[] {
  const rules = isNumbersByNature(file)
    ? allRules.filter((rule) => rule.id === "private-name")
    : allRules;
  const findings: Finding[] = [];
  const lines = text.split(/\r\n|\n|\r/).map((line) => line.normalize("NFKC"));
  lines.forEach((line, index) => {
    const fake = line.includes(FAKE_MARKER);
    for (const rule of rules) {
      if (fake && patternRules.has(rule)) continue;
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
    .map((path) => ({ path, content: git("show", `:${path}`) }))
    .filter(({ content }) => isText(content))
    .flatMap(({ path, content }) => scanText(content, rules, path));
}

/**
 * The private names to look for: every sender in `aliases.yaml` and the store, and every
 * name mentioned in the raw exports in `~/.cheap-pop/exports` and in `exportFiles` (the
 * export being ingested, wherever it is), without a leading `~`.
 * Mentions are read from the exports because the store drops the invisible marks that
 * show where a mentioned name ends. Names chosen for publishing (a
 * player's name and slugs) are left out, and so are names too short to scan for.
 * Missing files mean no names; nothing is created.
 */
export function privateNames(
  options: {
    aliasesPath?: string;
    storePath?: string;
    exportsDir?: string;
    exportFiles?: string[];
  } = {},
): string[] {
  const names = new Set<string>();
  const published = new Set<string>();

  const aliasesPath = options.aliasesPath ?? resolveAliasesPath();
  if (existsSync(aliasesPath)) {
    for (const player of loadAliases(aliasesPath).players()) {
      for (const sender of player.senders) names.add(sender);
      published.add(player.name.normalize("NFKC").toLowerCase());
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
  const exports = [
    ...filesUnder(exportsDir).filter((path) => path.endsWith(".txt")),
    ...(options.exportFiles ?? []),
  ];
  for (const file of exports) {
    for (const mention of readFileSync(file, "utf8").match(MENTION_WRAPPED) ?? []) {
      // "@", an opening mark, the name, a closing mark.
      names.add(mention.slice(2, -1));
    }
  }

  return [...names]
    .map((name) => name.normalize("NFKC").replace(/^~\s*/, "").trim())
    .filter((name) => name.length >= MIN_NAME_LENGTH && !published.has(name.toLowerCase()))
    .toSorted();
}

/** Every rule: the pattern rules, and one per private name. */
export function leakRules(names: string[] = []): LeakRule[] {
  return [...PATTERN_RULES, ...names.map((name) => nameRule(name))];
}

export function formatFindings(findings: Finding[]): string {
  return findings.map((f) => `  ${f.file}:${f.line}  ${f.rule}  ${f.masked}`).join("\n");
}
