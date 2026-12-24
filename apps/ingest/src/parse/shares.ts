/**
 * Running every registered game over a message.
 */
import { compareText } from "@cheap-pop/core";
import { games, isBotch, normalizeText, type GameDef, type Share } from "@cheap-pop/games";

/** One share found in a message, with the game that read it and how it scores. */
export interface FoundShare {
  game: GameDef;
  share: Share;
  /** The share's own lines, without commentary around it. */
  text: string;
  points: number;
}

/**
 * Normalizes a message and returns every share any game finds in it, in text order
 * (ties by game ID, so the order never depends on the registry's order).
 *
 * @throws {Error} Naming the game, when a game's parser or points throw: a bug in the game.
 */
export function findShares(message: string, gameList: readonly GameDef[] = games): FoundShare[] {
  const text = normalizeText(message);
  return gameList
    .flatMap((game) => {
      try {
        return game.parse(text).map((share) => ({
          game,
          share,
          text: text.slice(share.start, share.end),
          points: game.points.of(share),
        }));
      } catch (error) {
        // The message's text stays out of the error, which may be shown or pasted anywhere.
        throw new Error(`${game.id} failed to read a message`, { cause: error });
      }
    })
    .toSorted((a, b) => a.share.start - b.share.start || compareText(a.game.id, b.game.id));
}

const pad = (value: number) => String(value).padStart(2, "0");

/** A readable description of shares, for the `parse-share` command. */
export function formatShares(found: FoundShare[]): string {
  if (found.length === 0) return "No shares found.";
  return found
    .map(({ game, share, text, points }) => {
      const date =
        "number" in share.puzzle
          ? `#${share.puzzle.number}`
          : "posted" in share.puzzle
            ? "the day it was posted  (the share names no date)"
            : `${share.puzzle.year ?? "????"}-${pad(share.puzzle.month)}-${pad(share.puzzle.day)}` +
              (share.puzzle.year === undefined ? "  (year comes from the post date)" : "");
      return [
        `${game.name} (${game.id})`,
        `  puzzle   ${date}`,
        `  score    ${share.raw}`,
        `  points   ${Math.round(points * 100) / 100}${share.perfect ? "  perfect" : ""}${isBotch({ solved: share.solved, points }) ? "  botch" : ""}`,
        `  rounds   ${share.rounds?.map((round) => `${round.value ?? ""}${round.tier ?? ""}`).join(" ") ?? "(none)"}`,
        `  meta     ${JSON.stringify(share.meta ?? {})}`,
        "  text",
        ...text.split("\n").map((line) => `    | ${line}`),
      ].join("\n");
    })
    .join("\n\n");
}
