/**
 * The parse pipeline: every stored message, through every registered game.
 *
 * It runs from scratch on every ingest, so a new or fixed parser backfills all history.
 * Each game claims the spans of a message that belong to it, so one message can hold
 * several results; spans claimed twice are flagged. Players, one result per player per
 * puzzle, and the published files come later, from what this returns.
 *
 * @see docs/research/02-data-pipeline-and-privacy.md
 */
import { compareText, dayOf, Temporal, type GameId, type IsoDate } from "@cheap-pop/core";
import { games, resolvePuzzle, type GameDef, type Share } from "@cheap-pop/games";
import { publishedShareSchema } from "@cheap-pop/schema";
import type { StoredMessage } from "../store/store";
import { findShares } from "./shares";

/** One share read from one stored message, placed on its puzzle's day. */
export interface ParsedShare {
  messageId: number;
  tsUtc: string;
  sender: string;
  game: GameId;
  /** The puzzle key: its number for numbered games, its date for dated ones. */
  puzzle: string;
  /** The puzzle's day. */
  date: IsoDate;
  share: Share;
  points: number;
}

/** Two games claiming overlapping text in one message. Both shares are kept. */
export interface Overlap {
  messageId: number;
  games: [GameId, GameId];
}

/**
 * A share that is dropped rather than published: its puzzle names no real day ("Feb 30th"),
 * a day far from when it was posted (a mistyped number), its points fall outside 0–100, or
 * what it would publish breaks the published schema (a score line too long, say).
 * One bad share must not stop the rest from publishing, and its text is still not chat.
 */
export interface Unplaced {
  messageId: number;
  game: GameId;
  share: Share;
  reason: "no such puzzle" | "far from the post date" | "points out of range" | "not publishable";
}

/** How far a puzzle's day may be from the day it was posted: a day ahead, 180 days back. */
const DAYS_AHEAD = 1;
const DAYS_BEHIND = 180;

/** Why a placed share cannot be published, or null when it can. */
function problem(
  share: Share,
  date: IsoDate,
  postedAt: Temporal.Instant,
  points: number,
): Exclude<Unplaced["reason"], "no such puzzle"> | null {
  if (!(points >= 0 && points <= 100)) return "points out of range";
  if (!publishedShareSchema.safeParse(share).success) return "not publishable";
  const days = Temporal.PlainDate.from(dayOf(postedAt)).until(date).days;
  return days > DAYS_AHEAD || days < -DAYS_BEHIND ? "far from the post date" : null;
}

/** Runs `read`, naming the message in any error it throws, so a parser bug can be found. */
function withMessageId<T>(messageId: number, read: () => T): T {
  try {
    return read();
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Message ${messageId}: ${reason}`, { cause: error });
  }
}

export interface ParseRun {
  /** Ordered by message time, message ID, position in the message, then game. */
  shares: ParsedShare[];
  overlaps: Overlap[];
  unplaced: Unplaced[];
  /** Text messages read, and how many of them held at least one share. */
  messages: { text: number; withShares: number };
}

/** Runs every game over every text message. The same messages always give the same run. */
export function parseMessages(
  messages: readonly StoredMessage[],
  gameList: readonly GameDef[] = games,
): ParseRun {
  const run: ParseRun = {
    shares: [],
    overlaps: [],
    unplaced: [],
    messages: { text: 0, withShares: 0 },
  };
  const ordered = messages
    .filter((message) => message.kind === "text")
    .toSorted((a, b) => compareText(a.tsUtc, b.tsUtc) || a.id - b.id);

  for (const message of ordered) {
    run.messages.text += 1;
    const found = withMessageId(message.id, () => findShares(message.text, gameList));
    if (found.length > 0) run.messages.withShares += 1;

    // Shares come sorted by start: each later share that starts before this one ends overlaps it.
    for (const [index, current] of found.entries()) {
      for (const later of found.slice(index + 1)) {
        if (later.share.start >= current.share.end) break;
        run.overlaps.push({ messageId: message.id, games: [current.game.id, later.game.id] });
      }
    }

    for (const { game, share, points } of found) {
      const postedAt = Temporal.Instant.from(message.tsUtc);
      const placed = resolvePuzzle(game.puzzle, share.puzzle, postedAt);
      const reason = placed ? problem(share, placed.date, postedAt, points) : "no such puzzle";
      if (!placed || reason) {
        run.unplaced.push({
          messageId: message.id,
          game: game.id,
          share,
          reason: reason ?? "no such puzzle",
        });
        continue;
      }
      run.shares.push({
        messageId: message.id,
        tsUtc: message.tsUtc,
        sender: message.sender,
        game: game.id,
        puzzle: placed.puzzle,
        date: placed.date,
        share,
        points,
      });
    }
  }
  return run;
}
