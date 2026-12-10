/**
 * The files in `data/`, by name.
 *
 * `data/` is flat, and every file is named for what it holds: `manifest.json`,
 * `game-results-<year>.json` and `chat-stats-<year>.json`. Each file also carries its
 * `kind` (and `year`), and {@link schemaForFile} checks that the two agree, so a file
 * read on its own, or fetched by mistake, cannot be taken for another.
 */
import type { z } from "zod";
import { chatStatsFileSchema } from "./chat-stats";
import { manifestSchema } from "./manifest";
import { gameResultsFileSchema } from "./results";

export const MANIFEST_FILE = "manifest.json";

/** `game-results-2026.json` */
export function gameResultsFileName(year: number): string {
  return `game-results-${year}.json`;
}

/** `chat-stats-2026.json` */
export function chatStatsFileName(year: number): string {
  return `chat-stats-${year}.json`;
}

/** What a data file name says it holds, or `null` for a name that is not a data file. */
export function parseDataFileName(
  name: string,
): { kind: "manifest" } | { kind: "game-results" | "chat-stats"; year: number } | null {
  if (name === MANIFEST_FILE) return { kind: "manifest" };
  const match = /^(game-results|chat-stats)-(\d{4})\.json$/.exec(name);
  if (!match) return null;
  return {
    kind: match[1] === "game-results" ? "game-results" : "chat-stats",
    year: Number(match[2]),
  };
}

/**
 * The schema for a data file, by its name. For a yearly file it also requires the
 * file's `year` to be the one in its name. `kind` is fixed by each schema already.
 *
 * @returns `null` for a name that is not a data file.
 */
export function schemaForFile(name: string) {
  const file = parseDataFileName(name);
  if (!file) return null;
  if (file.kind === "manifest") return manifestSchema;
  const schema: z.ZodType<{ year: number }> =
    file.kind === "game-results" ? gameResultsFileSchema : chatStatsFileSchema;
  return schema.refine((data) => data.year === file.year, {
    message: `${name} must hold year ${file.year}`,
    path: ["year"],
  });
}
