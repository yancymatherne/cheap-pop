/**
 * Prints the unknown-score report ("Falls Count Anywhere") for a WhatsApp export: games
 * the group posts that no parser reads yet, most posted first. Prints only; writes nothing.
 *
 *   pnpm unknown-scores <export.txt> [--min-posts <n>] [--min-days <n>] [--tz <IANA zone>]
 *
 * `--min-posts` and `--min-days` lower (or raise) how often a group must be posted to show,
 * 3 times on 2 days by default. Lower, the report shows more one-off chat: still local only.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { ExportFormatError, readExport } from "../export/read";
import { privateNames } from "../leak/scan";
import { MIN_COUNT, MIN_DAYS, unknownScores } from "./unknown";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    tz: { type: "string" },
    "min-posts": { type: "string" },
    "min-days": { type: "string" },
  },
});
const [file] = positionals;
const USAGE =
  "Usage: pnpm unknown-scores <export.txt> [--min-posts <n>] [--min-days <n>] [--tz <IANA zone>]";

/** A flag's whole number, at least 1, or its default when not given. */
function atLeastOne(flag: string, value: string | undefined, fallback: number): number {
  if (value === undefined) return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) {
    console.error(`--${flag} must be a whole number, at least 1.\n${USAGE}`);
    process.exit(2);
  }
  return n;
}

if (!file) {
  console.error(USAGE);
  process.exit(2);
}
const minCount = atLeastOne("min-posts", values["min-posts"], MIN_COUNT);
const minDays = atLeastOne("min-days", values["min-days"], MIN_DAYS);

// pnpm runs this from the package folder; INIT_CWD is where the command was typed.
const path = resolve(process.env["INIT_CWD"] ?? process.cwd(), file);
if (!existsSync(path)) {
  console.error(`No such file: ${path}`);
  process.exit(1);
}

try {
  const { messages } = readExport(readFileSync(path, "utf8"), {
    // Export timestamps are in the exporting phone's zone; assume this computer's unless told.
    timeZone: values.tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  const text = messages.filter((message) => message.kind === "text");
  const names = [
    ...privateNames({ exportFiles: [path] }),
    ...text.map((m) => m.sender.replace(/^~\s*/u, "")),
  ];
  const groups = unknownScores(text, { names, minCount, minDays });

  console.log(
    `Falls Count Anywhere: ${groups.length} unparsed game(s) in ${text.length} messages ` +
      `(posted ${minCount}+ times on ${minDays}+ days). Local only: do not paste the labels anywhere public.\n`,
  );
  const width = Math.max(5, ...groups.map((group) => group.label.length));
  console.log(`${"Posts".padStart(5)}  ${"Senders".padStart(7)}  First       Last        Label`);
  for (const group of groups) {
    console.log(
      `${String(group.count).padStart(5)}  ${String(group.senders).padStart(7)}  ${group.first}  ${group.last}  ${group.label.padEnd(width)}`.trimEnd(),
    );
  }
} catch (error) {
  if (error instanceof ExportFormatError || error instanceof RangeError) {
    console.error(`Could not read the export: ${error.message}`);
    process.exit(1);
  }
  throw error;
}
