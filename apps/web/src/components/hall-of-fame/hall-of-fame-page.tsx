"use client";

import { Temporal, count, formatDay, type Player } from "@cheap-pop/core";
import { latestDate, type Holder } from "@cheap-pop/stats";
import { useData } from "@/lib/data/use-data";
import { heldRecords, recordValue } from "@/lib/records";
import { usePageTitle } from "@/lib/use-page-title";
import { loadSiteData, pendingView } from "../data-view";
import { PageHeader } from "../page-header";
import { PlayerName } from "../player-name";
import { Section } from "../section";
import { Shell } from "../shell";

const TO_BOARDS = { href: "/", label: "Boards" };

/** How long a record stood: from when `previous` took it to when `holder` beat it. */
const stood = (previous: Holder, holder: Holder) =>
  count(Temporal.PlainDate.from(previous.since).until(holder.since).days, "day");

/**
 * The hall of fame: every record with its holder, value and date, and for a broken one,
 * whose record it beat and how long that stood. The Hall of fame page (#223) finishes it to
 * the Records mockup.
 */
export function HallOfFamePage() {
  usePageTitle("Hall of fame");
  const state = useData(loadSiteData);
  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell back={TO_BOARDS}>{pending}</Shell>;

  const { manifest, results } = state.data;
  const players = new Map<string, Player>(manifest.players.map((player) => [player.id, player]));
  const latest = latestDate(results);
  const name = (holder: Holder) => players.get(holder.player)?.name ?? "Unknown";
  const games = new Map(manifest.games.map((game) => [game.id, game.name]));
  // The game, for a record within one, then when: "Connections · Sep 26", "week of Sep 14".
  const when = (holder: Holder) =>
    [
      holder.game && (games.get(holder.game) ?? holder.game),
      holder.detail ?? formatDay(holder.date, latest),
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <Shell back={TO_BOARDS}>
      <PageHeader title="Hall of fame" subtitle="All-time records, and who held them before." />

      <Section id="records-heading" title="Records">
        <ul className="divide-y rounded-2xl border bg-card">
          {heldRecords(results, manifest).map(({ record, holders }) => {
            const holder = holders.at(-1)!;
            const previous = holders.at(-2);
            return (
              <li key={record.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{record.label}</p>
                  <div className="flex flex-wrap items-center gap-x-1 text-muted-foreground">
                    <PlayerName player={players.get(holder.player)} />
                    <span>· {when(holder)}</span>
                  </div>
                  {previous && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {`Beat ${name(previous)}'s ${recordValue(record, previous.value)}, which stood ${stood(previous, holder)}`}
                    </p>
                  )}
                </div>
                <span className="font-heading text-lg font-bold tabular-nums">
                  {recordValue(record, holder.value)}
                </span>
              </li>
            );
          })}
        </ul>
      </Section>
    </Shell>
  );
}
