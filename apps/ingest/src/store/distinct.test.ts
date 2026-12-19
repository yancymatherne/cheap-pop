import { describe, expect, test } from "vitest";
import { distinctMessages } from "./distinct";
import type { StoredMessage } from "./store";

let nextId = 1;
function message(sender: string, text: string, extra: Partial<StoredMessage> = {}): StoredMessage {
  return {
    id: nextId++,
    tsUtc: "2026-12-13T15:30:00Z",
    sender,
    kind: "text",
    text,
    occurrences: 1,
    firstImportId: 1,
    lastImportId: 1,
    ...extra,
  };
}

// Mel's contact is saved as "Mel" on one phone and "Mel Jones" on the next.
const PLAYERS: Record<string, string> = { Mel: "p_mel", "Mel Jones": "p_mel", Dave: "p_dave" };
const playerOf = (sender: string) => PLAYERS[sender];
const texts = (messages: StoredMessage[]) => messages.map((m) => `${m.sender}: ${m.text}`);

describe("distinctMessages", () => {
  test("one message under two spellings of a sender is kept once, as the newest", () => {
    const old = message("Mel", "nice one");
    const renamed = message("Mel Jones", "nice one", { firstImportId: 2, lastImportId: 2 });

    const [only, ...rest] = distinctMessages([old, renamed], playerOf);

    expect(rest).toEqual([]);
    expect(only).toMatchObject({ id: renamed.id, sender: "Mel Jones", firstImportId: 1 });
  });

  test("repeats in a minute keep the most any one export saw", () => {
    const old = message("Mel", "lol", { occurrences: 2 });
    const renamed = message("Mel Jones", "lol", { firstImportId: 2, lastImportId: 2 });

    expect(distinctMessages([old, renamed], playerOf)).toMatchObject([{ occurrences: 2 }]);
  });

  test("the edited marker is not part of the text", () => {
    const edited = message("Dave", "fixed it <This message was edited>");

    expect(texts(distinctMessages([edited], playerOf))).toEqual(["Dave: fixed it"]);
  });

  test("an edit seen by a later import replaces the original", () => {
    const original = message("Dave", "see you at 9:30");
    const edit = message("Dave", "see you at 10 <This message was edited>", {
      firstImportId: 2,
      lastImportId: 2,
    });

    expect(texts(distinctMessages([original, edit], playerOf))).toEqual(["Dave: see you at 10"]);
  });

  test("a message the later import still has is not an edit's original", () => {
    const other = message("Dave", "another thing", { lastImportId: 2 });
    const edit = message("Dave", "see you at 10 <This message was edited>", {
      firstImportId: 2,
      lastImportId: 2,
    });

    expect(texts(distinctMessages([other, edit], playerOf))).toEqual([
      "Dave: another thing",
      "Dave: see you at 10",
    ]);
  });

  test("different players, kinds or minutes are different messages", () => {
    const messages = [
      message("Mel", "same"),
      message("Dave", "same"),
      message("Mel", "same", { kind: "media" }),
      message("Mel", "same", { tsUtc: "2026-12-13T15:31:00Z" }),
    ];

    expect(distinctMessages(messages, playerOf)).toHaveLength(4);
  });
});
