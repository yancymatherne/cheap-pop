import { describe, expect, test } from "vitest";
import { gameProblems } from "./_check";
import geosports from "./geosports";

const share = "GeoSports · Dec 9th\n700 / 1,000";

describe("gameProblems", () => {
  test("passes a valid game", () => {
    expect(gameProblems(geosports, [share])).toEqual([]);
  });

  test.each([
    ["an invalid tag", { tags: ["Has Spaces"] }, "tags.0"],
    ["an id with capitals", { id: "GeoSports" }, "id:"],
    ["an empty name", { name: "" }, "name:"],
    ["an http link", { url: "http://example.com" }, "url:"],
  ])("reports %s", (_what, change, problem) => {
    expect(gameProblems({ ...geosports, ...change }, []).join("\n")).toContain(problem);
  });

  test("reports points outside 0 to 100, and a score that is not a number", () => {
    const broken = {
      ...geosports,
      points: { version: 1, of: () => 101 },
      score: { label: "score", of: () => Number.NaN },
    };

    expect(gameProblems(broken, [share])).toEqual([
      'points must be 0 to 100, got 101 for "700 / 1,000"',
      'score must be a number or undefined, got NaN for "700 / 1,000"',
    ]);
  });

  test("reports a share the published schema refuses", () => {
    const wordy = {
      ...geosports,
      parse: (text: string) =>
        geosports
          .parse(text)
          .map((found) => Object.assign(found, { meta: { note: "x".repeat(41) } })),
    };

    expect(gameProblems(wordy, [share])).toEqual([
      'meta.note: Too big: expected string to have <=40 characters for "700 / 1,000"',
    ]);
  });
});
