/**
 * Imports a WhatsApp export, rebuilds data/, checks it and publishes it.
 *
 *   pnpm ingest <export.txt> [--dry-run] [--yes] [--tz <IANA zone>] [--order DMY|MDY|YMD]
 */
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { AliasesError } from "./aliases/aliases";
import type { DateOrder } from "./export/read";
import { ExportFormatError } from "./export/read";
import { ingest } from "./ingest";
import { StoreLocationError } from "./store/path";

const USAGE =
  "Usage: pnpm ingest <export.txt> [--dry-run] [--yes] [--tz <IANA zone>] [--order DMY|MDY|YMD]";
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    "dry-run": { type: "boolean" },
    yes: { type: "boolean" },
    tz: { type: "string" },
    order: { type: "string" },
  },
});
const ORDERS: DateOrder[] = ["DMY", "MDY", "YMD"];
const order = ORDERS.find((known) => known === values.order?.toUpperCase());
const [file] = positionals;
// One file only: `pnpm ingest -- file --dry-run` would pass the flag as a second file.
if (!file || positionals.length > 1 || (values.order !== undefined && !order)) {
  console.error(USAGE);
  process.exit(2);
}

// pnpm runs this from the package folder; INIT_CWD is where the command was typed.
const exportFile = resolve(process.env["INIT_CWD"] ?? process.cwd(), file);
if (!existsSync(exportFile)) {
  console.error(`No such file: ${exportFile}`);
  process.exit(1);
}

async function confirm(question: string): Promise<boolean> {
  if (!stdin.isTTY) return false;
  const prompt = createInterface({ input: stdin, output: stdout });
  try {
    return /^y(es)?$/i.test((await prompt.question(`\n${question} [y/N] `)).trim());
  } finally {
    prompt.close();
  }
}

try {
  const outcome = await ingest({
    root: join(import.meta.dirname, "../../.."),
    exportFile,
    // Export times are in the exporting phone's zone; assume this computer's unless told.
    timeZone: values.tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    ...(order ? { dateOrder: order } : {}),
    dryRun: values["dry-run"] === true,
    yes: values.yes === true,
    confirm,
  });
  process.exitCode = outcome.status === "failed" ? 1 : 0;
} catch (error) {
  if (
    error instanceof AliasesError ||
    error instanceof ExportFormatError ||
    error instanceof StoreLocationError ||
    error instanceof RangeError
  ) {
    console.error(`\n✗ ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
