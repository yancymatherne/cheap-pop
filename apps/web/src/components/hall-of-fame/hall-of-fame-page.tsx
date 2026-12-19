"use client";

import { Temporal, count, formatDay, type Player } from "@cheap-pop/core";
import { latestDate, type BrokenRecord, type Holder } from "@cheap-pop/stats";
import { useData } from "@/lib/data/use-data";
import { heldRecords, recentlyBroken, recordValue } from "@/lib/records";
import { usePageTitle } from "@/lib/use-page-title";
import { loadSiteData, pendingView } from "../data-view";
import { PageHeader } from "../page-header";
import { PlayerName } from "../player-name";
import { Section } from "../section";
import { Shell } from "../shell";

const TO_BOARDS = { href: "/", label: "Boards" };

/** How long the previous holder's record stood before it was beaten. */
const stood = ({ holder, previous }: BrokenRecord) =>
  count(Temporal.PlainDate.from(previous.since).until(holder.since).days, "day");

/**
 * The hall of fame: every record with its holder, value and date, and the records most
 * recently taken from someone else. The Hall of fame page (#223) finishes it to the Records
 * mockup, with the rarest feat.
 */
export function HallOfFamePage() {
  usePageTitle("Hall of fame");
  const state = useData(loadSiteData);
  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell back={TO_BOARDS}>{pending}</Shell>;

  const { manifest, results } = state.data;
  const players = new Map<string, Player>(manifest.players.map((player) => [player.id, player]));
  const latest = latestDate(results);
  const held = heldRecords(results, manifest);
  const broken = recentlyBroken(results, manifest);
  const name = (holder: Holder) => players.get(holder.player)?.name ?? "Unknown";
  const when = (holder: Holder) =>
    [formatDay(holder.date, latest), holder.detail].filter(Boolean).join(" · ");

  return (
    <Shell back={TO_BOARDS}>
      <PageHeader title="Hall of fame" subtitle="All-time records, and who held them before." />

      <Section id="records-heading" title="Records">
        <ul className="divide-y rounded-2xl border bg-card">
          {held.map(({ record, holders }) => {
            const holder = holders.at(-1)!;
            return (
              <li key={record.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{record.label}</p>
                  <div className="flex flex-wrap items-center gap-x-1 text-muted-foreground">
                    <PlayerName player={players.get(holder.player)} />
                    <span>· {when(holder)}</span>
                  </div>
                </div>
                <span className="font-heading text-lg font-bold tabular-nums">
                  {recordValue(record, holder.value)}
                </span>
              </li>
            );
          })}
        </ul>
      </Section>

      {broken.length > 0 && (
        <Section
          id="broken-heading"
          title="Recently broken"
          about="Who beat whom, and how long the old record stood."
        >
          <ul className="divide-y rounded-2xl border bg-card">
            {broken.map((item) => {
              const { record, holder, previous } = item;
              return (
                <li key={record.id} className="px-4 py-3 text-sm">
                  <p className="font-medium">{record.label}</p>
                  <p className="text-muted-foreground">
                    {`${name(holder)} beat ${name(previous)}'s ${recordValue(record, previous.value)}`}
                    {` · it stood ${stood(item)} · ${formatDay(holder.since, latest)}`}
                  </p>
                </li>
              );
            })}
          </ul>
        </Section>
      )}
    </Shell>
  );
}
