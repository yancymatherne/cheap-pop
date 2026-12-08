import { expect, test } from "vitest";

// Example of the snapshot pattern the game parsers will use: feed in a sample,
// snapshot the parsed result. The first run writes __snapshots__/; later runs
// compare against it, and CI fails rather than writing a missing snapshot.
// Delete this file once a real snapshot test exists.
test("snapshot example", () => {
  const parsed = { game: "example", puzzle: 123, solved: true, rounds: [{ value: 3, max: 6 }] };

  expect(parsed).toMatchSnapshot();
});
