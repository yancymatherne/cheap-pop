import { expect, test } from "vitest";
import { byId } from "./by-id";

test("keys each item by its ID", () => {
  const ann = { id: "p_ann", name: "Ann" };
  const ben = { id: "p_ben", name: "Ben" };
  const map = byId([ann, ben]);
  expect(map.get("p_ben")).toBe(ben);
  expect([...map.keys()]).toEqual(["p_ann", "p_ben"]);
});
