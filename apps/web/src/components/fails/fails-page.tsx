"use client";

import { count, formatDay } from "@cheap-pop/core";
import Link from "next/link";
import { groupFails, worstOffenders, type GroupFail } from "@/lib/fails";
import { gameHref, puzzleNumber } from "@/lib/games";
import { useReadySiteData, useSiteData } from "@/lib/site-data";
import { usePageTitle } from "@/lib/use-page-title";
import { Notice, pendingView } from "../data-view";
import { ResultRow } from "../game/puzzle-results";
import { PageHeader } from "../page-header";
import { Shell } from "../shell";
import { StatTile } from "../stat-tile";

const TO_HALL_OF_FAME = { href: "/hall-of-fame", label: "Hall of fame" };

/**
 * Group fails (the Fails mockup): how many puzzles beat everyone who played them and which
 * game did it most, then each one, newest first, with everyone's result.
 */
export function FailsPage() {
  usePageTitle("Group fails");
  const state = useSiteData();
  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell back={TO_HALL_OF_FAME}>{pending}</Shell>;

  const { results, gameName } = state.data;
  const fails = groupFails(results);
  const worst = worstOffenders(fails);
  const [onlyWorst] = worst.games;

  return (
    <Shell back={TO_HALL_OF_FAME}>
      <PageHeader
        title="Group fails"
        subtitle="Puzzles that beat everyone who played them, when two or more did."
      />
      {fails.length === 0 ? (
        <Notice title="No group fails yet">No puzzle has beaten everyone who played it.</Notice>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <StatTile label="Group fails" value={fails.length.toLocaleString("en-US")} />
            <StatTile
              label="Worst offender"
              value={worst.games.length === 1 && onlyWorst ? gameName(onlyWorst) : "A tie"}
              detail={
                worst.games.length === 1
                  ? `${worst.fails} of the ${fails.length}`
                  : `${worst.games.map(gameName).join(", ")}: ${count(worst.fails, "fail")} each`
              }
            />
          </div>
          <ul className="flex flex-col gap-3">
            {fails.map((fail) => (
              <FailCard key={`${fail.game}|${fail.puzzle}`} fail={fail} />
            ))}
          </ul>
        </>
      )}
    </Shell>
  );
}

/**
 * One group fail: the game and puzzle, which opens the game's page, the day, then each result
 * with its tiles, as on the game's page.
 */
function FailCard({ fail }: { fail: GroupFail }) {
  const { gameName, latest } = useReadySiteData();
  const number = puzzleNumber(fail.puzzle);
  return (
    <li className="rounded-2xl border bg-card">
      <div className="flex items-baseline justify-between gap-3 px-4 py-3">
        <h2 className="font-semibold">
          <Link href={gameHref(fail.game)} className="underline-offset-2 hover:underline">
            {gameName(fail.game)}
            {number && ` ${number}`}
          </Link>
        </h2>
        <span className="shrink-0 text-xs text-muted-foreground">
          {formatDay(fail.date, latest)}
        </span>
      </div>
      <ul className="divide-y border-t">
        {fail.results.map((result) => (
          <ResultRow key={result.player} player={result.player} result={result} />
        ))}
      </ul>
    </li>
  );
}
