import { describe, expect, test } from "vitest";
import { NAME_COUNT, initialsOf, randomName, slugOf } from "./names";

describe("randomName", () => {
  test("picks an adjective and a noun", () => {
    expect(randomName(() => 0)).toBe("Sleepy Otter");
    expect(randomName(() => 1)).toBe("Turbo Muffin");
  });

  test("every name makes a valid, distinct slug", () => {
    const slugs = new Set<string>();
    for (let adjective = 0; adjective < 40; adjective += 1) {
      for (let noun = 0; noun < 40; noun += 1) {
        const picks = [adjective, noun];
        const slug = slugOf(randomName(() => picks.shift() ?? 0));
        expect(slug).toMatch(/^[a-z]+-[a-z]+$/);
        slugs.add(slug);
      }
    }

    expect(slugs.size).toBe(NAME_COUNT);
    expect(NAME_COUNT).toBe(1600);
  });
});

describe("slugOf", () => {
  test.each([
    ["Dave", "dave"],
    ["Sleepy Otter", "sleepy-otter"],
    ["  José  O'Brien ", "jose-o-brien"],
    ["D.J. 2", "d-j-2"],
  ])("%j", (name, slug) => {
    expect(slugOf(name)).toBe(slug);
  });
});

describe("initialsOf", () => {
  test.each([
    ["Dave", "D"],
    ["Turbo Muffin", "TM"],
    ["mary jane watson", "MJ"],
    ["  émile  ", "É"],
  ])("%j", (name, initials) => {
    expect(initialsOf(name)).toBe(initials);
  });
});
