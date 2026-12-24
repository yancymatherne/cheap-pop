"use client";

import { formatDay, type GameId } from "@cheap-pop/core";
import { badgesByGame } from "@cheap-pop/stats";
import { badgeHolders } from "@/lib/awards";
import { useReadySiteData } from "@/lib/data/site-data";
import { BadgeItem } from "../badge-item";
import { RecordItem } from "../record-item";
import { Section } from "../section";

/**
 * A game's own badges and records, and who holds them: the records held in it, then every badge
 * it has, greyed until someone earns it, as on the Badges page.
 */
export function GameBadgesAndRecords({ game }: { game: GameId }) {
  const { awards, players, latest, recordsByGame } = useReadySiteData();
  const holders = badgeHolders(awards);
  const records = recordsByGame.get(game) ?? [];
  const badges = badgesByGame.get(game) ?? [];

  return (
    <Section
      id="badges-records-heading"
      title="Badges and records"
      about="This game's own, and who holds each."
    >
      {records.length > 0 && (
        <ul className="divide-y rounded-2xl border bg-card">
          {records.map(({ record, holders: held }) => {
            const holder = held.at(-1);
            return (
              holder && (
                <RecordItem
                  key={record.id}
                  record={record}
                  holder={holder}
                  previous={held.at(-2)}
                  when={holder.detail ?? formatDay(holder.date, latest)}
                />
              )
            );
          })}
        </ul>
      )}
      <ul className="divide-y rounded-2xl border bg-card">
        {badges.map((badge) => (
          <BadgeItem
            key={badge.id}
            badge={badge}
            holders={holders.get(badge.id) ?? []}
            targeted={false}
            players={players}
            latest={latest}
          />
        ))}
      </ul>
    </Section>
  );
}
