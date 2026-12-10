import type { ChatDay } from "@cheap-pop/core";
import { z } from "zod";
import { count, isoDate, playerId, year } from "./fields";
import { SCHEMA_VERSION } from "./version";

/** One player's chat activity on one day. See `ChatDay` in `@cheap-pop/core`. */
export const chatDaySchema = z.strictObject({
  date: isoDate,
  player: playerId,
  messages: count,
  media: count,
}) satisfies z.ZodType<ChatDay>;

/**
 * `data/chat-stats-<year>.json`: message and media counts per player per day of that
 * year. Never any text.
 */
export const chatStatsFileSchema = z
  .strictObject({
    kind: z.literal("chat-stats"),
    year: year,
    schemaVersion: z.literal(SCHEMA_VERSION),
    days: z.array(chatDaySchema),
  })
  .superRefine((file, ctx) => {
    const seen = new Set<string>();
    file.days.forEach((day, index) => {
      if (!day.date.startsWith(`${file.year}-`)) {
        ctx.addIssue({
          code: "custom",
          path: ["days", index, "date"],
          message: `A day dated ${day.date} does not belong in the ${file.year} file`,
        });
      }
      const key = `${day.date}|${day.player}`;
      if (seen.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["days", index],
          message: `Duplicate entry for ${day.player} on ${day.date}`,
        });
      }
      seen.add(key);
    });
  });

/** The contents of a `data/chat-stats-<year>.json` file. */
export type ChatStatsFile = z.infer<typeof chatStatsFileSchema>;
