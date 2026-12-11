/**
 * Scans every text file in the repo for personal details (see `isScanned` for the few
 * it skips).
 *
 *   pnpm leak-check            scans the files on disk
 *   pnpm leak-check --staged   scans what the next commit would hold (the pre-commit hook)
 *
 * Exits with 1 on any finding. Findings are printed masked. In CI there is no
 * aliases.yaml or message store, so only the pattern rules run.
 */
import { join } from "node:path";
import {
  filesToScan,
  formatFindings,
  leakRules,
  privateNames,
  scanFiles,
  scanStaged,
} from "./scan";

const root = join(import.meta.dirname, "../../../..");
const names = privateNames();
const staged = process.argv.includes("--staged");
const rules = leakRules(names);
const files = staged ? [] : filesToScan(root);
const findings = staged ? scanStaged(root, rules) : scanFiles(root, files, rules);

const what = staged ? "staged files" : `${files.length} files`;
const scope = `${what}, ${names.length} private names from ~/.cheap-pop`;
if (findings.length > 0) {
  console.error(`Leak check failed (${scope}):\n${formatFindings(findings)}`);
  console.error(
    "\nRemove these before committing or publishing. Matches are masked: a = letter, 9 = digit.",
  );
  process.exit(1);
}
console.log(`Leak check passed (${scope}).`);
