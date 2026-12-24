import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { savedState, useSessionState } from "./session-state";

const INITIAL = { column: "average", direction: "best" };

afterEach(() => sessionStorage.clear());

describe("savedState", () => {
  test("gives the initial value when nothing is saved", () => {
    expect(savedState("sort", INITIAL)).toEqual(INITIAL);
  });

  test("keeps the initial value for a field the saved one lacks", () => {
    sessionStorage.setItem("sort", JSON.stringify({ column: "played" }));
    expect(savedState("sort", INITIAL)).toEqual({ column: "played", direction: "best" });
  });

  test("gives the initial value for a saved one that is no longer valid", () => {
    sessionStorage.setItem("sort", JSON.stringify({ column: "retired" }));
    expect(savedState("sort", INITIAL, (saved) => saved.column !== "retired")).toEqual(INITIAL);
  });

  test("gives the initial value for unreadable JSON", () => {
    sessionStorage.setItem("sort", "{not json");
    expect(savedState("sort", INITIAL)).toEqual(INITIAL);
  });
});

function Shown({ id }: { id: string }) {
  const [sort] = useSessionState(id, INITIAL);
  return `${sort.column} ${sort.direction}`;
}

describe("useSessionState", () => {
  test("starts from what was saved under its key", () => {
    sessionStorage.setItem("game-sort:a", JSON.stringify({ column: "best", direction: "worst" }));
    expect(renderToString(createElement(Shown, { id: "game-sort:a" }))).toBe("best worst");
    expect(renderToString(createElement(Shown, { id: "game-sort:b" }))).toBe("average best");
  });
});
