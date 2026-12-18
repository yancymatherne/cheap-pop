import { readFileSync } from "node:fs";
import { join } from "node:path";
import { manifestSchema } from "@cheap-pop/schema";
import { describe, expect, test } from "vitest";
import { pendingView } from "./data-view";

const manifest = manifestSchema.parse(
  JSON.parse(
    readFileSync(join(import.meta.dirname, "../lib/data/sample-data/manifest.json"), "utf8"),
  ),
);

describe("pendingView", () => {
  test("data with players but no results is a notice, so no page has to handle it", () => {
    const view = pendingView({ status: "ready", data: { manifest, results: [] } });

    expect(manifest.players.length).toBeGreaterThan(0);
    expect(view).toMatchObject({ props: { title: "No scores yet" } });
  });

  test("data with results lets the page show it", () => {
    const results = [
      {
        date: "2026-12-08",
        game: "connections",
        puzzle: "1276",
        player: "p_x",
        raw: "",
        points: 80,
        solved: true,
        perfect: false,
      },
    ];
    expect(pendingView({ status: "ready", data: { manifest, results } })).toBeNull();
  });
});
