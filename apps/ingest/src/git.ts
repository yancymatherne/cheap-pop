/**
 * Running git from ingest and the leak check.
 */
import { execFileSync } from "node:child_process";

/**
 * The most output a git command may give. A year's game-results file passed Node's
 * default of 1 MiB in December 2026, which stopped ingest reading what was published.
 */
const MAX_OUTPUT = 64 * 1024 * 1024;

/**
 * Runs git in `root` and returns its output, untrimmed. A failure throws with git's
 * error output in the message.
 */
export function runGit(root: string, ...args: string[]): string {
  return execFileSync("git", args, {
    cwd: root,
    encoding: "utf8",
    stdio: "pipe",
    maxBuffer: MAX_OUTPUT,
  });
}
