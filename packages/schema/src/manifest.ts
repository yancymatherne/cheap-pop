import { PLAYER_COLORS, type Game, type Player } from "@cheap-pop/core";
import { z } from "zod";
import { gameId, playerId, slug, timeZone, year } from "./fields";
import { SCHEMA_VERSION } from "./version";

/** A published player. See `Player` in `@cheap-pop/core`. */
export const playerSchema = z.strictObject({
  id: playerId,
  name: z.string().min(1).max(40),
  slugs: z.array(slug).min(1).max(20),
  initials: z.string().min(1).max(3),
  // A palette name; a hex until the data is republished with names (#141).
  color: z.union([
    z.enum(PLAYER_COLORS),
    z.string().regex(/^#[0-9a-fA-F]{6}$/, "Expected a palette color like bluish-green"),
  ]),
  avatar: z
    .string()
    .max(100)
    .regex(/^[a-z0-9][a-z0-9/_.-]*$/, "Expected a relative file path")
    .optional(),
  city: z.string().min(1).max(60).optional(),
  tz: timeZone.optional(),
  mergedInto: playerId.optional(),
}) satisfies z.ZodType<Player>;

/** A published game. See `Game` in `@cheap-pop/core`. */
export const gameSchema = z.strictObject({
  id: gameId,
  name: z.string().min(1).max(60),
  url: z.url({ protocol: /^https$/ }).max(200),
  tags: z
    .array(z.string().regex(/^[a-z][a-z0-9-]{0,19}$/, "Expected a short lowercase tag"))
    .max(10),
  pointsVersion: z.int().min(1),
}) satisfies z.ZodType<Game>;

function duplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) repeated.add(value);
    seen.add(value);
  }
  return [...repeated];
}

/**
 * `data/manifest.json`: the players, the games and which yearly files exist.
 *
 * Beyond the shape, it checks that IDs and slugs are unique (a slug must lead to one
 * player) and that every `mergedInto` points at another player in the file who is not
 * merged themselves, so a merge resolves in one step.
 */
export const manifestSchema = z
  .strictObject({
    kind: z.literal("manifest"),
    schemaVersion: z.literal(SCHEMA_VERSION),
    /** When the data was generated, in UTC. */
    lastUpdated: z.iso.datetime(),
    players: z.array(playerSchema),
    games: z.array(gameSchema),
    /** The years that have a `game-results-<year>.json` file, so the site knows what to fetch. */
    gameResultYears: z.array(year),
    /** The years that have a `chat-stats-<year>.json` file. */
    chatStatsYears: z.array(year),
  })
  .superRefine((manifest, ctx) => {
    const report = (path: string, what: string, values: string[]) => {
      for (const value of duplicates(values)) {
        ctx.addIssue({ code: "custom", path: [path], message: `Duplicate ${what}: ${value}` });
      }
    };
    report(
      "players",
      "player ID",
      manifest.players.map((player) => player.id),
    );
    report(
      "players",
      "player slug",
      manifest.players.flatMap((player) => player.slugs),
    );
    report(
      "games",
      "game ID",
      manifest.games.map((game) => game.id),
    );
    report("gameResultYears", "year", manifest.gameResultYears.map(String));
    report("chatStatsYears", "year", manifest.chatStatsYears.map(String));

    const byId = new Map(manifest.players.map((player) => [player.id, player]));
    manifest.players.forEach((player, index) => {
      if (player.mergedInto === undefined) return;
      const target = byId.get(player.mergedInto);
      const problem =
        player.mergedInto === player.id || !target
          ? `mergedInto must name another player in the manifest: ${player.mergedInto}`
          : target.mergedInto === undefined
            ? undefined
            : `mergedInto must name a player who is not merged: ${player.mergedInto} is merged into ${target.mergedInto}`;
      if (problem) {
        ctx.addIssue({ code: "custom", path: ["players", index, "mergedInto"], message: problem });
      }
    });
  });

/** The contents of `data/manifest.json`. */
export type Manifest = z.infer<typeof manifestSchema>;
