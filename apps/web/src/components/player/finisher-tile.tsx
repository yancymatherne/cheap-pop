import type { PlayerId } from "@cheap-pop/core";
import { FINISHER_HEAD_TO_HEADS, finisher } from "@/lib/profile";
import { useReadySiteData } from "@/lib/site-data";
import { StatTileText, statTile } from "../stat-tile";

/**
 * A player's Finisher, their best game by win rate, as a full-width tile: "Tightrope · won 81
 * of 92 head-to-heads", or how many head-to-heads a game needs before there is one.
 */
export function FinisherTile({ player }: { player: PlayerId }) {
  const { results, games } = useReadySiteData();
  const best = finisher(results, player);
  return (
    <div className={statTile(false, "col-span-2")}>
      <StatTileText
        label="Finisher · best game by win rate"
        value={best ? (games.get(best.game)?.name ?? best.game) : "Not yet"}
        detail={
          best
            ? `Won ${best.won} of ${best.of} head-to-heads`
            : `Needs ${FINISHER_HEAD_TO_HEADS} head-to-heads in one game`
        }
      />
    </div>
  );
}
