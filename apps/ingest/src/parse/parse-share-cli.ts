/**
 * Shows what the game parsers read from a pasted message.
 *
 *   pbpaste | pnpm parse-share
 *   pnpm parse-share <message.txt>
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { findShares, formatShares } from "./shares";

const [file] = process.argv.slice(2);
// pnpm runs this from the package folder; INIT_CWD is where the command was typed.
const text = file
  ? readFileSync(resolve(process.env["INIT_CWD"] ?? process.cwd(), file), "utf8")
  : readFileSync(0, "utf8");

console.log(formatShares(findShares(text)));
