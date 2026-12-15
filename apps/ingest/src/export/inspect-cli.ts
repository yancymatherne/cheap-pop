/**
 * Prints a content-free summary of a WhatsApp export.
 *
 *   pnpm inspect-export <export.txt> [--tz <IANA zone>]
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { formatSummary, summarizeExport } from "./inspect";
import { ExportFormatError } from "./read";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { tz: { type: "string" } },
});
const [file] = positionals;

if (!file) {
  console.error("Usage: pnpm inspect-export <export.txt> [--tz <IANA zone>]");
  process.exit(2);
}

// Export timestamps are in the exporting phone's zone; assume this computer's unless told.
const timeZone = values.tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone;

try {
  // pnpm runs this from the package folder; INIT_CWD is where the command was typed.
  const path = resolve(process.env["INIT_CWD"] ?? process.cwd(), file);
  if (!existsSync(path)) {
    console.error(`No such file: ${path}`);
    process.exit(1);
  }
  const summary = summarizeExport(readFileSync(path, "utf8"), {
    timeZone,
  });
  console.log(formatSummary(summary));
} catch (error) {
  if (error instanceof ExportFormatError || error instanceof RangeError) {
    console.error(`Could not read the export: ${error.message}`);
    process.exit(1);
  }
  throw error;
}
