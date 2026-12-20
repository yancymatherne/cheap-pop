import { count, type PlayerId } from "@cheap-pop/core";
import { championTime, currentReign, reignDays } from "@cheap-pop/stats";
import { useReadySiteData } from "@/lib/site-data";
import { StatTileText, statTile } from "../stat-tile";

/**
 * A player's time with the title belt, as a full-width tile: "Champion · Day 5 of reign 5 ·
 * 83 days as champion in all", "3 reigns · 5 days as champion", or "Never held it".
 */
export function TitleBeltTile({ player }: { player: PlayerId }) {
  const { reigns, latest } = useReadySiteData();
  const time = championTime(reigns, player, latest);
  const current = currentReign(reigns);
  const reign = current?.player === player ? current : undefined;
  const days = count(time.days, "day");
  return (
    <div className={statTile(false, "col-span-2")}>
      <StatTileText
        label="Title belt"
        value={reign ? "Champion" : time.reigns > 0 ? count(time.reigns, "reign") : "Never held it"}
        detail={
          reign
            ? `Day ${reignDays(reign, latest)} of reign ${time.reigns} · ${days} as champion in all`
            : time.reigns > 0
              ? `${days} as champion`
              : undefined
        }
      />
    </div>
  );
}
