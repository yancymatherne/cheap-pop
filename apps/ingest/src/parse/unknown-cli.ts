/**
 * Prints the unknown-score report ("Falls Count Anywhere") for a WhatsApp export: games
 * the group posts that no parser reads yet, most posted first. Prints only; writes nothing.
 *
 *   pnpm unknown-scores <export.txt> [--tz <IANA zone>]
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { ExportFormatError, readExport } from "../export/read";
import { privateNames } from "../leak/scan";
import { MIN_COUNT, MIN_DAYS, unknownScores } from "./unknown";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { tz: { type: "string" } },
});
const [file] = positionals;

if (!file) {
  console.error("Usage: pnpm unknown-scores <export.txt> [--tz <IANA zone>]");
  process.exit(2);
}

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
  const groups = unknownScores(text, { names });

  console.log(
    `Falls Count Anywhere: ${groups.length} unparsed game(s) in ${text.length} messages ` +
      `(posted ${MIN_COUNT}+ times on ${MIN_DAYS}+ days). Local only: do not paste the labels anywhere public.\n`,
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
