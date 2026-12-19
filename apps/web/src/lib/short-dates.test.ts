/**
 * Every short date on the site goes through `formatDay` or `formatMonth` in core, so one rule
 * decides when a date shows its year (#229). This fails when a file formats a month itself.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, test } from "vitest";

const ROOT = join(import.meta.dirname, "../../../..");
const SOURCES = ["apps/web/src", "packages/stats/src", "packages/games/src", "packages/core/src"];
/** The formatters themselves. */
const FORMATTER = "packages/core/src/dates.ts";
/** When ingest last published, with its time: a moment, not a puzzle date, and always recent. */
const UPDATED_TIME = "apps/web/src/components/home/home-page.tsx";

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });

test("no file but core's formatters writes a month", () => {
  const offenders = SOURCES.flatMap((source) => files(join(ROOT, source)))
    .map((path) => relative(ROOT, path))
    .filter((path) => path !== FORMATTER && path !== UPDATED_TIME)
    .filter((path) =>
      /\bmonth:\s*"(short|long|narrow|numeric|2-digit)"/.test(
        readFileSync(join(ROOT, path), "utf8"),
      ),
    );

  expect(offenders).toEqual([]);
});
