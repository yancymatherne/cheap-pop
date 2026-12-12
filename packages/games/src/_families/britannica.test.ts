import { describe, expect, test } from "vitest";
import { isBritannicaLink, nextLine, previousLine } from "./britannica";

describe("britannica helpers", () => {
  const text = "Title\n\nDate\nBody\n\n\nScore";

  test("nextLine skips blank lines and stops at the end", () => {
    expect(nextLine(text, 5)).toEqual({ text: "Date", start: 7, end: 11 });
    expect(nextLine(text, 11)?.text).toBe("Body");
    expect(nextLine(text, 16)?.text).toBe("Score");
    expect(nextLine(text, text.length)).toBeNull();
    expect(nextLine("Body\n\n", 4)).toBeNull();
  });

  test("previousLine skips blank lines and stops at the start", () => {
    expect(previousLine(text, 7)).toEqual({ text: "Title", start: 0, end: 5 });
    expect(previousLine(text, 19)?.text).toBe("Body");
    expect(previousLine(text, 0)).toBeNull();
    expect(previousLine("\n\nBody", 2)).toBeNull();
  });

  test("isBritannicaLink matches the game's link written either way", () => {
    const links = [
      "https://www.britannica.com/quiz/tightrope",
      "britannica.com/quiz/tightrope/",
      "http://britannica.com/quiz/tightrope",
    ];

    expect(links.map((link) => isBritannicaLink(link, "quiz/tightrope"))).toEqual([
      true,
      true,
      true,
    ]);
    expect(isBritannicaLink("https://www.britannica.com/games/loop/12", "quiz/tightrope")).toBe(
      false,
    );
  });
});
