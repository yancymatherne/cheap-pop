import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { StoreLocationError } from "../store/path";
import { AliasesError, loadAliases, senderKey } from "./aliases";

const temp: string[] = [];
function aliasesFile(content?: string): string {
  const dir = mkdtempSync(join(tmpdir(), "cheap-pop-aliases-"));
  temp.push(dir);
  const path = join(dir, "aliases.yaml");
  if (content !== undefined) writeFileSync(path, content);
  return path;
}
afterEach(() => {
  for (const dir of temp.splice(0)) rmSync(dir, { recursive: true, force: true });
});

// 555-01xx numbers and 07700 900xxx numbers are reserved for fiction.
const SAMPLE = `# Who is who.
players:
  p_7kq2xw:
    name: Dave
    slugs: [dave]
    initials: D
    senders: ["+1 555 0101", "Dave Work"]  # two phones
    location: { city: Seattle, tz: America/Los_Angeles, precision: city }
  p_m3c9da:
    name: Sleepy Otter
    slugs: [sleepy-otter]
    senders: ["+44 7700 900123"]
`;

/** A predictable stand-in for randomness: hands out the given numbers, then repeats the last. */
function sequence(...values: number[]) {
  let index = 0;
  return (max: number) => (values[Math.min(index++, values.length - 1)] ?? 0) % max;
}

describe("loading", () => {
  test("reads players and their details", () => {
    const aliases = loadAliases(aliasesFile(SAMPLE));

    expect(aliases.players()).toEqual([
      {
        id: "p_7kq2xw",
        name: "Dave",
        slugs: ["dave"],
        initials: "D",
        senders: ["+1 555 0101", "Dave Work"],
        location: { city: "Seattle", tz: "America/Los_Angeles", precision: "city" },
      },
      {
        id: "p_m3c9da",
        name: "Sleepy Otter",
        slugs: ["sleepy-otter"],
        senders: ["+44 7700 900123"],
      },
    ]);
  });

  test.each([
    ["a file that does not exist yet", undefined],
    ["an empty file", ""],
    ["a file with only a comment", "# nothing yet\n"],
    ["a file with an empty players key", "players:\n"],
  ])("%s has no players", (_label, content) => {
    expect(loadAliases(aliasesFile(content)).players()).toEqual([]);
  });

  test("refuses a file inside a git repository", () => {
    expect(() => loadAliases(join(import.meta.dirname, "aliases.yaml"))).toThrow(
      StoreLocationError,
    );
  });
});

const sample = () => loadAliases(aliasesFile(SAMPLE));

describe("resolving a sender", () => {
  test("by number or by contact name", () => {
    expect(sample().resolve("+1 555 0101")).toBe("p_7kq2xw");
    expect(sample().resolve("Dave Work")).toBe("p_7kq2xw");
    expect(sample().resolve("+44 7700 900123")).toBe("p_m3c9da");
  });

  test("however the phone formats the number or the name", () => {
    expect(sample().resolve("+1 (555) 0101")).toBe("p_7kq2xw");
    expect(sample().resolve("‪+1 555-0101‬")).toBe("p_7kq2xw");
    expect(sample().resolve("+44 7700 900 123")).toBe("p_m3c9da");
    expect(sample().resolve("dave  work")).toBe("p_7kq2xw");
  });

  test("an unknown sender resolves to nothing", () => {
    expect(sample().resolve("+1 555 0199")).toBeUndefined();
    expect(sample().resolve("Dave")).toBeUndefined();
  });

  test("after a merge, both players' senders resolve to the survivor", () => {
    const merged = loadAliases(
      aliasesFile(`players:
  p_7kq2xw: { name: Dave, slugs: [dave, sleepy-otter], senders: ["+1 555 0101", "+44 7700 900123"] }
`),
    );

    expect(merged.resolve("+1 555 0101")).toBe("p_7kq2xw");
    expect(merged.resolve("+44 7700 900123")).toBe("p_7kq2xw");
  });
});

describe("senderKey", () => {
  test.each([
    ["+1 (555) 010-1234", "+15550101234"],
    ["+1 555 010 1234", "+15550101234"],
    ["‪+1 555‑010‑1234‬", "+15550101234"],
    ["Dave Work", "dave work"],
    ["~ Mel", "mel"],
    ["~Mel", "mel"],
    ["Agent 47", "agent 47"],
    ["Dave 2", "dave 2"],
  ])("%j", (sender, key) => {
    expect(senderKey(sender)).toBe(key);
  });
});

describe("unknown senders", () => {
  test("get a random ID and a stand-in name, saved to the file", () => {
    const path = aliasesFile(SAMPLE);
    const aliases = loadAliases(path);

    const added = aliases.addUnknownSenders(["+1 555 0199"]);
    aliases.save();

    expect(added).toHaveLength(1);
    expect(added[0]?.id).toMatch(/^p_[a-z0-9]{6}$/);
    expect(added[0]?.name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
    expect(added[0]?.senders).toEqual(["+1 555 0199"]);
    expect(readFileSync(path, "utf8")).toContain(added[0]?.id ?? "missing");
  });

  test("keep the same ID and name on every later run", () => {
    const path = aliasesFile(SAMPLE);
    const first = loadAliases(path);
    const [created] = first.addUnknownSenders(["+1 555 0199"]);
    first.save();

    for (let run = 0; run < 3; run += 1) {
      const again = loadAliases(path);
      expect(again.addUnknownSenders(["+1 555 0199", "+1 (555) 0199"])).toEqual([]);
      expect(again.changed).toBe(false);
      expect(again.resolve("+1 555 0199")).toBe(created?.id);
      expect(again.players().find((player) => player.id === created?.id)?.name).toBe(created?.name);
      again.save();
    }
  });

  test("known senders are left alone, and each new sender gets one player", () => {
    const aliases = loadAliases(aliasesFile(SAMPLE));

    const added = aliases.addUnknownSenders([
      "Dave Work",
      "New Person",
      "+1 555 0101",
      "new person",
      "Another",
    ]);

    expect(added.map((player) => player.senders)).toEqual([["New Person"], ["Another"]]);
    expect(aliases.players()).toHaveLength(4);
  });

  test("never merge with an existing player, even with the same contact name", () => {
    const aliases = loadAliases(aliasesFile(SAMPLE));

    const [created] = aliases.addUnknownSenders(["Dave"]);

    expect(created?.id).not.toBe("p_7kq2xw");
    expect(created?.name).not.toBe("Dave");
  });

  test("saving keeps the file's comments and existing entries", () => {
    const path = aliasesFile(SAMPLE);
    const aliases = loadAliases(path);
    aliases.addUnknownSenders(["+1 555 0199"]);
    aliases.save();
    const saved = readFileSync(path, "utf8");

    expect(saved).toContain("# Who is who.");
    expect(saved).toContain("# two phones");
    expect(saved).toContain('senders: ["+1 555 0101", "Dave Work"] # two phones');
    expect(loadAliases(path).players().slice(0, 2)).toEqual(
      loadAliases(aliasesFile(SAMPLE)).players(),
    );
  });

  test("nothing new means nothing is written", () => {
    const path = aliasesFile();
    const aliases = loadAliases(path);
    aliases.addUnknownSenders([]);
    aliases.save();

    expect(existsSync(path)).toBe(false);
  });

  test("a new file is created readable only by its owner", () => {
    const path = aliasesFile();
    const aliases = loadAliases(path);
    aliases.addUnknownSenders(["+1 555 0199"]);
    aliases.save();

    expect(statSync(path).mode & 0o777).toBe(0o600);
    expect(loadAliases(path).players()).toHaveLength(1);
  });

  test("works on a file whose players key is empty", () => {
    const path = aliasesFile("# header\nplayers:\n");
    const aliases = loadAliases(path);
    aliases.addUnknownSenders(["+1 555 0199"]);
    aliases.save();

    expect(readFileSync(path, "utf8")).toContain("# header");
    expect(loadAliases(path).players()).toHaveLength(1);
  });
});

describe("IDs and names come from randomness, never from the sender", () => {
  test("the same sender in two fresh files gets different IDs and usually different names", () => {
    const ids = new Set<string>();
    const names = new Set<string>();
    for (let run = 0; run < 20; run += 1) {
      const [created] = loadAliases(aliasesFile()).addUnknownSenders(["+1 555 0199"]);
      ids.add(created?.id ?? "");
      names.add(created?.name ?? "");
    }

    expect(ids.size).toBe(20);
    expect(names.size).toBeGreaterThan(10);
  });

  test("with the same random numbers, different senders get the same ID and name", () => {
    const one = loadAliases(aliasesFile()).addUnknownSenders(
      ["+1 555 0199"],
      sequence(3, 1, 4, 1, 5, 9, 2, 6),
    );
    const two = loadAliases(aliasesFile()).addUnknownSenders(
      ["Someone Else"],
      sequence(3, 1, 4, 1, 5, 9, 2, 6),
    );

    expect(one[0]?.id).toBe("p_dbebfj");
    expect(two[0]?.id).toBe(one[0]?.id);
    expect(two[0]?.name).toBe(one[0]?.name);
  });

  // The ID is random letters and digits, so it can hold "555" by chance: the test above shows
  // it comes from the random numbers alone. A name and its slugs come from word lists.
  test("the name and slugs carry no digits from the sender", () => {
    for (let run = 0; run < 50; run += 1) {
      const [created] = loadAliases(aliasesFile()).addUnknownSenders(["+1 555 0199"]);

      expect(`${created?.name} ${created?.slugs.join(" ")}`).not.toMatch(/\d/);
    }
  });

  test("a name or slug already taken is skipped", () => {
    // The random numbers first produce "Sleepy Otter", which the sample already uses.
    const aliases = loadAliases(aliasesFile(SAMPLE));
    const [created] = aliases.addUnknownSenders(
      ["+1 555 0199"],
      sequence(0, 0, 0, 0, 0, 0, /* name: */ 0, 0, /* next name: */ 1, 1),
    );

    expect(created?.name).toBe("Turbo Muffin");
    expect(created?.slugs).toEqual(["turbo-muffin"]);
  });

  test("every new player in one run gets a different name and ID", () => {
    const aliases = loadAliases(aliasesFile());
    const added = aliases.addUnknownSenders(Array.from({ length: 200 }, (_, n) => `Sender ${n}`));

    expect(new Set(added.map((player) => player.id)).size).toBe(200);
    expect(new Set(added.map((player) => player.name)).size).toBe(200);
  });
});

const load = (content: string) => () => loadAliases(aliasesFile(content));

describe("a renamed player", () => {
  test("gets the new name's slug first, keeps the old one, and saves both", () => {
    const path = aliasesFile(`# Who is who.
players:
  p_m3c9da:
    name: Mel  # was Sleepy Otter
    slugs: [sleepy-otter]
    senders: ["+44 7700 900123"]
`);
    const aliases = loadAliases(path);

    expect(aliases.players()[0]?.slugs).toEqual(["mel", "sleepy-otter"]);
    expect(aliases.changed).toBe(true);
    aliases.save();
    const saved = readFileSync(path, "utf8");
    expect(saved).toContain("slugs: [mel, sleepy-otter]");
    expect(saved).toContain("# was Sleepy Otter");
    expect(loadAliases(path).changed).toBe(false);
  });

  test("renamed back, the old slug moves to the front again instead of repeating", () => {
    const aliases = loadAliases(
      aliasesFile("players:\n  p_m3c9da: { name: Sleepy Otter, slugs: [mel, sleepy-otter] }\n"),
    );
    expect(aliases.players()[0]?.slugs).toEqual(["sleepy-otter", "mel"]);
  });

  test("a name whose slug is already first changes nothing", () => {
    expect(loadAliases(aliasesFile(SAMPLE)).changed).toBe(false);
  });

  test("a new name whose slug is another player's stops ingest", () => {
    const path = aliasesFile(`players:
  p_7kq2xw: { name: Dave, slugs: [dave] }
  p_m3c9da: { name: Dave!, slugs: [sleepy-otter] }
`);
    expect(() => loadAliases(path)).toThrow(
      'p_m3c9da is now named "Dave!", whose slug "dave" is already p_7kq2xw\'s. Pick another name, or merge the two players.',
    );
  });

  test("a rename past 20 slugs stops ingest", () => {
    const old = Array.from({ length: 20 }, (_, n) => `old-${n}`).join(", ");
    const path = aliasesFile(`players:\n  p_m3c9da: { name: Mel, slugs: [${old}] }\n`);
    expect(() => loadAliases(path)).toThrow("would have 21 slugs");
  });
});

describe("mistakes in the file", () => {
  test("the same sender under two players", () => {
    const content = `players:
  p_7kq2xw: { name: Dave, slugs: [dave], senders: ["+1 555 0101"] }
  p_m3c9da: { name: Mel, slugs: [mel], senders: ["Mel", "+1 (555) 0101"] }
`;

    expect(load(content)).toThrow(AliasesError);
    expect(load(content)).toThrow(
      'the sender "+1 (555) 0101" is listed under two players, p_7kq2xw and p_m3c9da. A sender belongs to one player.',
    );
  });

  test("the same sender twice under one player is fine", () => {
    const aliases = loadAliases(
      aliasesFile(
        'players:\n  p_7kq2xw: { name: Dave, slugs: [dave], senders: ["+1 555 0101", "+1 (555) 0101"] }\n',
      ),
    );

    expect(aliases.resolve("+1 555 0101")).toBe("p_7kq2xw");
  });

  test("a slug used by two players, including a past slug", () => {
    expect(
      load(`players:
  p_7kq2xw: { name: Dave, slugs: [dave, davey] }
  p_m3c9da: { name: Davey, slugs: [davey] }
`),
    ).toThrow('the slug "davey" is used by two players, p_7kq2xw and p_m3c9da');
  });

  test("two players with the same name", () => {
    expect(
      load(`players:
  p_7kq2xw: { name: Dave, slugs: [dave] }
  p_m3c9da: { name: dave, slugs: [dave-2] }
`),
    ).toThrow('two players are both named "dave"');
  });

  test.each([
    [
      "an ID in the wrong form",
      "players:\n  dave: { name: Dave, slugs: [dave] }\n",
      "players.dave",
    ],
    [
      "a field that is not known",
      "players:\n  p_7kq2xw: { name: Dave, slugs: [dave], phone: x }\n",
      "players.p_7kq2xw",
    ],
    ["no slugs", "players:\n  p_7kq2xw: { name: Dave }\n", "players.p_7kq2xw.slugs"],
    [
      "a slug that is not a slug",
      "players:\n  p_7kq2xw: { name: Dave, slugs: [Dave Smith] }\n",
      "players.p_7kq2xw.slugs.0",
    ],
    [
      "a time zone that does not exist",
      "players:\n  p_7kq2xw: { name: Dave, slugs: [dave], location: { tz: Mars/Olympus } }\n",
      "players.p_7kq2xw.location.tz",
    ],
  ])("%s", (_label, content, where) => {
    expect(load(content)).toThrow(`is not in the expected shape at ${where}`);
  });

  test("YAML that does not parse", () => {
    expect(load("players: [unclosed\n")).toThrow("is not valid YAML");
  });
});
