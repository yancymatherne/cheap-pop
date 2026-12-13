import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { openStore } from "../store/store";
import { PATTERN_RULES, isFictionalNumber, nameRule } from "./patterns";
import {
  FAKE_MARKER,
  filesToScan,
  isScanned,
  leakRules,
  privateNames,
  scanFiles,
  scanStaged,
  scanText,
} from "./scan";

// Numbers here are from ranges reserved for drama (UK 020 7946 0xxx), so they are not
// real, but they are not in the allowed fictional ranges either: the scan must flag them.
const rules = (text: string) => scanText(text, PATTERN_RULES).map((f) => f.rule);

function tempDir(): string {
  return mkdtempSync(join(tmpdir(), "leak-"));
}

function write(path: string, content: string): void {
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, content);
}

describe("pattern rules", () => {
  test.each([
    "+44 20 7946 0123", // leak-check: fake
    "+442079460123", // leak-check: fake
    "020 7946 0123", // leak-check: fake
    "(020) 7946-0123", // leak-check: fake
    '"sender": "+44 20 7946 0999"', // leak-check: fake
  ])("flags a phone number: %s", (text) => {
    expect(rules(text)).toEqual(["phone-number"]);
  });

  test.each([
    "+1 (555) 010-1234",
    "+1 312 555 0199",
    "07700 900123",
    "+44 7700 900999",
    '"date": "2026-12-07"',
    "2026-12-07T13:05:00Z",
    "2025-01-01 2026-12-31",
    "693 / 1,000",
    "Puzzle #1275",
    '"points": 69.3, "score": 693',
    "12/13/26, 9:14 AM - Dave: hi",
    '"id": "p_dave01"',
    "+1 555 0101",
    "97 93 100 96 95",
    "99 0 100 98 100",
  ])("lets through %s", (text) => {
    expect(rules(text)).toEqual([]);
  });

  // Written with escapes, so this file holds no number the scan would see.
  test.each([
    ["no-break spaces", "+44\u00A020\u00A07946\u00A00123"],
    ["narrow no-break spaces", "+44\u202F20\u202F7946\u202F0123"],
    ["non-breaking hyphens", "020\u20117946\u20110123"],
    ["slashes", "020/7946/0123"], // leak-check: fake
    ["full-width digits", "\uFF10\uFF12\uFF10 \uFF17\uFF19\uFF14\uFF16 \uFF10\uFF11\uFF12\uFF13"],
    ["two-digit groups with a leading zero", "06 12 34 56 78"], // leak-check: fake
  ])("flags a phone number written with %s", (_what, text) => {
    expect(rules(text)).toEqual(["phone-number"]);
  });

  test(`skips the pattern rules on a line marked "${FAKE_MARKER}", but not the name rules`, () => {
    const line = `"+44 20 7946 0123", Mel Jones // ${FAKE_MARKER}`; // leak-check: fake

    expect(scanText(line, leakRules(["Mel Jones"])).map((f) => f.rule)).toEqual(["private-name"]);
  });

  test("flags WhatsApp mentions, wrapped or bare", () => {
    expect(rules("nice one @\u2068~Jo\u2069!")).toEqual(["mention"]);
    expect(rules("@447700900123 nice")).toEqual(["mention"]); // leak-check: fake
  });

  test("flags long hex strings, such as hashed numbers", () => {
    expect(rules('"player": "5d41402abc4b2a76b9719d911017c592"')).toEqual(["hash"]); // leak-check: fake
    expect(rules(`"id": "${"ab12".repeat(16)}"`)).toEqual(["hash"]);
  });

  test("knows the fictional ranges", () => {
    expect(isFictionalNumber("+1 (312) 555-0100")).toBe(true);
    expect(isFictionalNumber("+1 (312) 555-0200")).toBe(false); // leak-check: fake
    expect(isFictionalNumber("+1 (555) 010-1234")).toBe(true);
    expect(isFictionalNumber("+44 7700 900000")).toBe(true);
    expect(isFictionalNumber("+44 7700 901000")).toBe(false); // leak-check: fake
  });
});

describe("name rules", () => {
  test("match the whole name, ignoring case and spacing", () => {
    const rule = [nameRule("Mel Jones")];

    expect(scanText("by MEL  jones today", rule)).toHaveLength(1);
    for (const joined of ["mel-jones", "mel.jones", "mel_jones", "@mel.jones"]) {
      expect(scanText(joined, rule)).toHaveLength(1);
    }
    expect(scanText("Melanie Jones", rule)).toEqual([]);
    expect(scanText("Mel Jonesy", rule)).toEqual([]);
  });

  test("match accents however they are encoded", () => {
    const composed = "Jos\u00E9 Ruiz";
    const decomposed = "Jose\u0301 Ruiz";

    expect(scanText(decomposed, [nameRule(composed)])).toHaveLength(1);
    expect(scanText(composed, [nameRule(decomposed)])).toHaveLength(1);
  });

  test("report masked matches, never the name itself", () => {
    const [finding] = scanText("x\nMel Jones", [nameRule("Mel Jones")], "data/a.json");

    expect(finding).toEqual({
      file: "data/a.json",
      line: 2,
      rule: "private-name",
      masked: "aaa aaaaa",
    });
  });
});

describe("privateNames", () => {
  test("collects senders and mentioned names, but not published names or short ones", () => {
    const home = tempDir();
    write(
      join(home, "aliases.yaml"),
      [
        "players:",
        "  p_mel002:",
        "    name: Mel",
        "    slugs: [mel]",
        '    senders: ["Mel Jones", "Mel"]',
      ].join("\n"),
    );
    const store = openStore(join(home, "raw.sqlite"));
    store.importExport("x.txt", {
      dateOrder: "MDY",
      timeZone: "UTC",
      systemLines: 0,
      messages: [
        { tsUtc: "2026-12-07T09:00:00Z", sender: "+44 20 7946 0123", kind: "text", text: "hi" }, // leak-check: fake
        { tsUtc: "2026-12-07T09:01:00Z", sender: "Al", kind: "text", text: "hi" },
      ],
    });
    store.close();
    write(
      join(home, "exports", "chat.txt"),
      "12/7/26, 9:02 AM - Mel Jones: well done @\u2068~Priya Shah\u2069 and @\u2068~Jo\u2069",
    );

    expect(
      privateNames({
        aliasesPath: join(home, "aliases.yaml"),
        storePath: join(home, "raw.sqlite"),
        exportsDir: join(home, "exports"),
      }),
    ).toEqual(["+44 20 7946 0123", "Mel Jones", "Priya Shah"]); // leak-check: fake
  });

  test("is empty when there is nothing in ~/.cheap-pop, and creates nothing", () => {
    const home = tempDir();

    expect(
      privateNames({
        aliasesPath: join(home, "aliases.yaml"),
        storePath: join(home, "raw.sqlite"),
        exportsDir: join(home, "exports"),
      }),
    ).toEqual([]);
    expect(filesToScan(home)).toEqual([]);
  });

  test("reads mentions from the export being ingested, wherever it is", () => {
    const home = tempDir();
    const exportFile = join(tempDir(), "WhatsApp Chat.txt");
    write(exportFile, "12/7/26, 9:02 AM - Mel: nice @\u2068~Priya Shah\u2069");

    expect(
      privateNames({
        aliasesPath: join(home, "aliases.yaml"),
        storePath: join(home, "raw.sqlite"),
        exportsDir: join(home, "exports"),
        exportFiles: [exportFile],
      }),
    ).toEqual(["Priya Shah"]);
  });
});

function repo(): string {
  const root = tempDir();
  write(join(root, "data", "manifest.json"), '{"generatedAt": "2026-12-07T13:05:00Z"}');
  write(join(root, "packages", "games", "src", "wordle", "fixtures", "plain.txt"), "4/6");
  write(join(root, "apps", "web", "src", "app.css"), "--size: 020 7946 0123;"); // leak-check: fake
  write(join(root, "docs", "notes.md"), "Wordle 4/6");
  writeFileSync(join(root, "docs", "logo.png"), Buffer.from([0x89, 0x50, 0x00, 0x01]));
  return root;
}

const relativeTo = (root: string, paths: string[]) =>
  paths.map((path) => path.slice(root.length + 1));

describe("the check", () => {
  test("covers every text file; numbers by nature get the name rule only", () => {
    const root = repo();

    expect(relativeTo(root, filesToScan(root))).toEqual([
      "apps/web/src/app.css",
      "data/manifest.json",
      "docs/notes.md",
      "packages/games/src/wordle/fixtures/plain.txt",
    ]);
    expect(scanFiles(root, filesToScan(root), leakRules())).toEqual([]);
  });

  test("in a git repo, covers tracked and new files, not ignored ones", () => {
    const root = gitRepo();
    write(join(root, ".gitignore"), "out/\n");
    write(join(root, "tracked.md"), "a");
    execFileSync("git", ["add", "."], { cwd: root });
    write(join(root, "new.test.ts"), "b");
    write(join(root, "out", "page.html"), "c");

    expect(relativeTo(root, filesToScan(root))).toEqual([
      ".gitignore",
      "new.test.ts",
      "tracked.md",
    ]);
  });

  test("a seeded leak in a test file fails, with a masked report", () => {
    const root = repo();
    // A fake number with no-break spaces, written with escapes so this file stays clean.
    write(
      join(root, "apps", "web", "src", "x.test.ts"),
      "4/6\nMel Jones on +44\u00A020\u00A07946\u00A00123",
    );

    const findings = scanFiles(root, filesToScan(root), leakRules(["Mel Jones"]));

    expect(findings.map((f) => `${f.file}:${f.line} ${f.rule} ${f.masked}`)).toEqual([
      "apps/web/src/x.test.ts:2 phone-number +99 99 9999 9999", // leak-check: fake
      "apps/web/src/x.test.ts:2 private-name aaa aaaaa",
    ]);
  });

  test("the repo itself is clean", () => {
    const root = join(import.meta.dirname, "../../../..");

    expect(scanFiles(root, filesToScan(root), leakRules())).toEqual([]);
  });
});

describe("which files are covered", () => {
  test.each([
    ["data/game-results-2026.json", true],
    ["packages/games/src/geosports/fixtures/plain.txt", true],
    ["packages/games/src/geosports/parse.test.ts", true],
    ["docs/research/07-game-catalog.md", true],
    ["README.md", true],
    ["notes.gitkeep", true],
    ["data/.gitkeep", false],
    ["docs/design/home.html", true],
    ["apps/web/src/app/globals.css", true],
    ["pnpm-lock.yaml", true],
    ["apps/web/node_modules/x/index.js", false],
  ])("%s: %s", (path, expected) => {
    expect(isScanned(path)).toBe(expected);
  });
});

test("files that are numbers by nature get the name rule only", () => {
  const withName = [nameRule("Quentin Example"), ...PATTERN_RULES];
  const text = "Quentin Example\n.x { width: 020 7946 0123 }"; // leak-check: fake

  expect(scanText(text, withName, "docs/design/home.html").map((f) => f.rule)).toEqual([
    "private-name",
  ]);
  expect(scanText(text, withName, "docs/notes.md").map((f) => f.rule)).toEqual([
    "private-name",
    "phone-number",
  ]);
});

function gitRepo(): string {
  const root = tempDir();
  execFileSync("git", ["init", "-q"], { cwd: root });
  return root;
}

describe("scanStaged", () => {
  const fixture = join("packages", "games", "src", "wordle", "fixtures", "chat.txt");

  test("scans the staged version, so a leak fixed only on disk is still caught", () => {
    const root = gitRepo();
    write(join(root, fixture), "4/6\n+44 20 7946 0123"); // leak-check: fake
    execFileSync("git", ["add", "."], { cwd: root });
    write(join(root, fixture), "4/6");

    expect(scanStaged(root, PATTERN_RULES)).toEqual([
      {
        file: "packages/games/src/wordle/fixtures/chat.txt",
        line: 2,
        rule: "phone-number",
        masked: "+99 99 9999 9999", // leak-check: fake
      },
    ]);
    expect(scanFiles(root, filesToScan(root), PATTERN_RULES)).toEqual([]);
  });

  test("ignores a leak on disk that is not staged", () => {
    const root = gitRepo();
    write(join(root, fixture), "4/6\n+44 20 7946 0123"); // leak-check: fake

    expect(scanStaged(root, PATTERN_RULES)).toEqual([]);
  });
});
