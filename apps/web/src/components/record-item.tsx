"use client";

import { Temporal, count, formatDay } from "@cheap-pop/core";
import type { Holder, RecordHolders } from "@cheap-pop/stats";
import { recordValue } from "@/lib/records";
import { useReadySiteData } from "@/lib/site-data";
import { PlayerName } from "./player-name";

/** How long a record stood: from when `previous` took it to when `holder` beat it. */
const stood = (previous: Holder, holder: Holder) =>
  count(Temporal.PlainDate.from(previous.since).until(holder.since).days, "day");

/**
 * A record's row: its name, its holder and `when` they set it, and its value. A broken one
 * says whose record it beat, when, and how long that stood.
 */
export function RecordItem({
  record,
  holder,
  previous,
  when,
}: {
  record: RecordHolders["record"];
  holder: Holder;
  /** Whoever held it before, if it was ever broken. */
  previous: Holder | undefined;
  /** When it was set, as the list says it: "Connections · Sep 26", "week of Sep 14". */
  when: string;
}) {
  const { players, latest } = useReadySiteData();
  const name = (held: Holder) => players.get(held.player)?.name ?? "Unknown";
  return (
    <li className="flex items-center gap-3 px-4 py-3 text-sm">
      <div className="min-w-0 flex-1">
        <p className="font-medium">{record.label}</p>
        <div className="flex flex-wrap items-center gap-x-1 text-muted-foreground">
          <PlayerName player={players.get(holder.player)} />
          <span>· {when}</span>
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
  );
}
