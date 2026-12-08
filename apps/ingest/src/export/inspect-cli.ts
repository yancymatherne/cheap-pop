/**
 * Prints a content-free summary of a WhatsApp export.
 *
 *   pnpm inspect-export <export.txt> [--tz <IANA zone>] [--order DMY|MDY|YMD]
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { formatSummary, summarizeExport } from "./inspect";
import { ExportFormatError, type DateOrder } from "./read";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { tz: { type: "string" }, order: { type: "string" } },
});
const [file] = positionals;
const ORDERS: DateOrder[] = ["DMY", "MDY", "YMD"];
const order = ORDERS.find((known) => known === values.order?.toUpperCase());

if (!file || (values.order !== undefined && !order)) {
  console.error("Usage: pnpm inspect-export <export.txt> [--tz <IANA zone>] [--order DMY|MDY|YMD]");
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
    ...(order ? { dateOrder: order } : {}),
  });
  console.log(formatSummary(summary));
} catch (error) {
  if (error instanceof ExportFormatError || error instanceof RangeError) {
    console.error(`Could not read the export: ${error.message}`);
    process.exit(1);
  }
  throw error;
}
