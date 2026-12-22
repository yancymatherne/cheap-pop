/**
 * Scaffolds a new game: its folder, a `defineGame` stub, a parser stub, a test file and a
 * fixtures folder, and its line in the registry. The result passes `pnpm check`; then the
 * real work is the parser, the fixtures and the rules.
 *
 *   pnpm new:game <id>
 *
 * Node runs it directly. What it writes goes through Prettier with the repo's own config,
 * so it matches whatever the format check expects.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { format, resolveConfig } from "prettier";

/** Lowercase letters and digits in hyphen-separated words, as `isValidId` in core. */
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** `nyt-mini` → `NytMini`, for a name to start from and an import name. */
function words(id: string): string[] {
  return id.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1));
}

/** A JavaScript name for the game's import in the registry: `nyt-mini` → `nytMini`. */
function importName(id: string): string {
  const [first = "", ...rest] = words(id);
  const name = first.toLowerCase() + rest.join("");
  return /^\d/.test(name) ? `game${words(id).join("")}` : name;
}

function indexFile(id: string): string {
  return `import { defineGame } from "../define";
import { parse } from "./parse";

// TODO: every field below is a placeholder. See packages/games/README.md and the
// game's entry in docs/research/07-game-catalog.md.
export default defineGame({
  id: "${id}",
  name: "${words(id).join(" ")}",
  // An emoji no badge uses yet: a test fails on one that is taken.
  icon: "🎲",
  url: "https://example.com/${id}",
  tags: [],
  puzzle: { kind: "dated" },
  better: "higher",
  parse,
  points: { version: 1, of: () => 0 },
  score: { label: "score", of: () => undefined },
});
`;
}

const PARSE = `import type { Share } from "../define";

/**
 * Finds every share of this game in a message.
 *
 * TODO: match only on the game's strong anchors (a header line, a domain), and end each
 * share where the share format ends. Text that merely looks like a score must never
 * produce a share.
 */
export function parse(_text: string): Share[] {
  return [];
}
`;

function testFile(id: string): string {
  return `import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { normalizeText } from "../_text";
import game from ".";

const dir = join(import.meta.dirname, "fixtures");
const fixtures = readdirSync(dir).filter((name) => name.endsWith(".txt"));

describe("${id}", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const text = normalizeText(readFileSync(join(dir, name), "utf8"));
    const shares = game.parse(text);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("finds nothing in chat that is not a share", () => {
    expect(game.parse("nice one, 4/6 for me today")).toEqual([]);
  });
});
`;
}

function fixturesReadme(id: string): string {
  return `# ${words(id).join(" ")} fixtures

One message per file. Share lines come from real shares with nothing that identifies who posted them; any comment text is invented. The leak check scans these files.

| File | Case |
| ---- | ---- |
`;
}

/** Adds the game's import and its entry to the registry, keeping both lists sorted. */
function register(registry: string, id: string): string {
  const name = importName(id);
  const imports = [...registry.matchAll(/^import (\w+) from "\.\/([a-z0-9-]+)";$/gm)];
  const last = imports.at(-1);
  const list = /export const games: readonly GameDef\[\] = \[([^\]]*)\];/.exec(registry);
  if (!last || !list) throw new Error("registry.ts is not in the expected shape.");

  const lines = [...imports.map((m) => m[0]), `import ${name} from "./${id}";`].toSorted((a, b) =>
    a.localeCompare(b),
  );
  const names = [
    ...(list[1] ?? "")
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean),
    name,
  ].toSorted();
  const start = imports[0]?.index ?? 0;
  const end = last.index + last[0].length;
  return (registry.slice(0, start) + lines.join("\n") + registry.slice(end)).replace(
    list[0],
    `export const games: readonly GameDef[] = [${names.join(", ")}];`,
  );
}

/** Formats a file's content as Prettier would with the repo's config. */
async function prettier(path: string, content: string): Promise<string> {
  return format(content, { ...(await resolveConfig(path)), filepath: path });
}

/**
 * Creates a game under `src` and registers it.
 *
 * @throws If the id is not a valid game id, or the game already exists.
 */
export async function newGame(src: string, id: string): Promise<string[]> {
  if (!ID.test(id) || id.length > 40) {
    throw new Error(
      `"${id}" is not a game id: use lowercase letters and digits in hyphen-separated words, like nyt-mini.`,
    );
  }
  const dir = join(src, id);
  if (existsSync(dir)) throw new Error(`${id} already exists: ${dir}`);

  const registryPath = join(src, "registry.ts");
  const files: [string, string][] = [
    [join(dir, "index.ts"), indexFile(id)],
    [join(dir, "parse.ts"), PARSE],
    [join(dir, "parse.test.ts"), testFile(id)],
    [join(dir, "fixtures", "README.md"), fixturesReadme(id)],
    [registryPath, register(readFileSync(registryPath, "utf8"), id)],
  ];
  const formatted = await Promise.all(files.map(([path, content]) => prettier(path, content)));
  mkdirSync(join(dir, "fixtures"), { recursive: true });
  files.forEach(([path], i) => writeFileSync(path, formatted[i] ?? ""));
  return files.map(([path]) => path);
}

if (import.meta.main) {
  const id = process.argv[2];
  if (!id) {
    console.error("Usage: pnpm new:game <id>");
    process.exit(2);
  }
  try {
    const src = join(import.meta.dirname, "..", "src");
    for (const path of await newGame(src, id)) console.log(`  wrote ${path.slice(src.length + 1)}`);
    console.log(
      `\nNext: fill in src/${id}/index.ts, add fixtures and write the parser. See packages/games/README.md.`,
    );
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
