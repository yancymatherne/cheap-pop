/**
 * Scans what gets published, and the test fixtures, for personal details.
 *
 *   pnpm leak-check
 *
 * Exits with 1 on any finding. Findings are printed masked. In CI there is no
 * aliases.yaml or message store, so only the pattern rules run.
 */
import { join } from "node:path";
import { filesToScan, formatFindings, leakRules, privateNames, scanFiles } from "./scan";

const root = join(import.meta.dirname, "../../../..");
const names = privateNames();
const files = filesToScan(root);
const findings = scanFiles(root, files, leakRules(names));

const scope = `${files.length} files, ${names.length} private names from ~/.cheap-pop`;
if (findings.length > 0) {
  console.error(`Leak check failed (${scope}):\n${formatFindings(findings)}`);
  console.error(
    "\nRemove these before committing or publishing. Matches are masked: a = letter, 9 = digit.",
  );
  process.exit(1);
}
console.log(`Leak check passed (${scope}).`);
