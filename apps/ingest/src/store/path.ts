import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";

/** Thrown when the store would be created somewhere it must never be. */
export class StoreLocationError extends Error {
  override name = "StoreLocationError";
}

/** Environment variable that moves the local data folder away from `~/.cheap-pop`. */
export const HOME_ENV = "CHEAP_POP_HOME";

/** The folder for local-only data: `$CHEAP_POP_HOME` if set, otherwise `~/.cheap-pop`. */
export function localDataDir(env: NodeJS.ProcessEnv = process.env): string {
  const override = env[HOME_ENV];
  return resolve(override && override.trim() !== "" ? override : join(homedir(), ".cheap-pop"));
}

/** The git repository that contains `path`, or `null` when it is not inside one. */
export function enclosingRepo(path: string): string | null {
  let dir = resolve(path);
  for (;;) {
    if (existsSync(join(dir, ".git"))) return dir;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

/**
 * Decides where the raw message store lives, and refuses anywhere inside a git
 * repository.
 *
 * The store holds every message exactly as sent, with real names and numbers. It must
 * never be somewhere it could be committed, so this is a hard error with no override.
 *
 * @param path - An explicit path; otherwise `raw.sqlite` in {@link localDataDir}.
 * @throws {StoreLocationError} If the path is inside a git repository.
 */
export function resolveStorePath(path?: string, env: NodeJS.ProcessEnv = process.env): string {
  const resolved = resolve(path ?? join(localDataDir(env), "raw.sqlite"));
  const repo = enclosingRepo(dirname(resolved));
  if (repo) {
    throw new StoreLocationError(
      `Refusing to keep the raw message store at ${resolved}: it is inside the git repository ` +
        `${repo}. Raw messages must stay outside any repository. Use the default (~/.cheap-pop) ` +
        `or set ${HOME_ENV} to a folder that is not in a repository.`,
    );
  }
  return resolved;
}
