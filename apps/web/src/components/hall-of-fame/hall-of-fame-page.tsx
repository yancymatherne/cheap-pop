"use client";

import { compareText, formatDay, formatMonth } from "@cheap-pop/core";
import { earliestDate, type Holder } from "@cheap-pop/stats";
import { useReadySiteData } from "@/lib/data/site-data";
import { WhenReady } from "../data-view";
import { PageHeader } from "../page-header";
import { RecordItem } from "../record-item";
import { Section } from "../section";
import { Shell } from "../shell";
import { HonorLinks } from "../honor-links";
import { PAGES } from "@/lib/pages";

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
  const { gameName, latest, records, results } = useReadySiteData();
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
            <RecordItem
              key={record.id}
              record={record}
              holder={holder}
              previous={previous}
              when={when(holder)}
            />
          ))}
        </ul>
      </Section>
    </>
  );
}
