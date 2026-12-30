import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { runGit } from "./git";

test("reads a committed file past Node's default 1 MiB output limit", () => {
  const root = mkdtempSync(join(tmpdir(), "cheap-pop-git-"));
  const content = "x".repeat(2 * 1024 * 1024);
  writeFileSync(join(root, "big.json"), content);
  runGit(root, "init", "-q");
  runGit(root, "add", "big.json");
  runGit(root, "-c", "user.name=test", "-c", "user.email=test@example.com", "commit", "-qm", "big");

  expect(runGit(root, "show", "HEAD:big.json")).toBe(content);
});

test("a failure carries git's own error", () => {
  const root = mkdtempSync(join(tmpdir(), "cheap-pop-git-"));

  expect(() => runGit(root, "show", "HEAD:missing.json")).toThrow(/not a git repository/);
});
