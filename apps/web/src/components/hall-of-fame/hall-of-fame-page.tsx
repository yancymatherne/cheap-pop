"use client";

import { Temporal, compareText, count, formatDay, formatMonth } from "@cheap-pop/core";
import { earliestDate, type Holder } from "@cheap-pop/stats";
import { recordValue } from "@/lib/records";
import { useReadySiteData } from "@/lib/site-data";
import { WhenReady } from "../data-view";
import { PageHeader } from "../page-header";
import { PlayerName } from "../player-name";
import { Section } from "../section";
import { Shell } from "../shell";
import { HonorLinks } from "../honor-links";
import { PAGES } from "@/lib/pages";

/** How long a record stood: from when `previous` took it to when `holder` beat it. */
const stood = (previous: Holder, holder: Holder) =>
  count(Temporal.PlainDate.from(previous.since).until(holder.since).days, "day");

/** When a record was last broken: when its holder took it from someone; empty if never. */
const brokenAt = (row: { holder: Holder; previous?: Holder | undefined }) =>
  row.previous ? row.holder.since : "";

/**
 * The hall of fame: every record with its holder, value and date, the most recently broken
 * first, then those never broken. A broken one says whose record it beat, when, and how long
 * that stood.
 */
export function HallOfFamePage() {
  return (
    <Shell>
      <HonorLinks />
      <WhenReady>
        <HallOfFameContent />
      </WhenReady>
    </Shell>
  );
}

function HallOfFameContent() {
  const { players, gameName, latest, records, results } = useReadySiteData();
  const name = (holder: Holder) => players.get(holder.player)?.name ?? "Unknown";
  // The game, for a record within one, then when: "Connections · Sep 26", "week of Sep 14".
  const when = (holder: Holder) =>
    [holder.game && gameName(holder.game), holder.detail ?? formatDay(holder.date, latest)]
      .filter(Boolean)
      .join(" · ");

  // Each record with its holder now, the most recently broken first; ties keep the records' order.
  const byLatestBreak = records
    .flatMap(({ record, holders }) => {
      const holder = holders.at(-1);
      return holder ? [{ record, holder, previous: holders.at(-2) }] : [];
    })
    .toSorted((a, b) => compareText(brokenAt(b), brokenAt(a)));

  return (
    <>
      <PageHeader
        title={PAGES.hallOfFame.title}
        subtitle={`All-time records since ${formatMonth(earliestDate(results), { year: true })}, the most recently broken first.`}
      />

      <Section id="records-heading" title="Records">
        <ul className="divide-y rounded-2xl border bg-card">
          {byLatestBreak.map(({ record, holder, previous }) => (
            <li key={record.id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{record.label}</p>
                <div className="flex flex-wrap items-center gap-x-1 text-muted-foreground">
                  <PlayerName player={players.get(holder.player)} />
                  <span>· {when(holder)}</span>
                </div>
                {previous && (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {`Beat ${name(previous)}'s ${recordValue(record, previous.value)} on ${formatDay(holder.since, latest)}, which stood ${stood(previous, holder)}`}
                  </p>
                )}
              </div>
              <span className="font-heading text-lg font-bold tabular-nums">
                {recordValue(record, holder.value)}
              </span>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
