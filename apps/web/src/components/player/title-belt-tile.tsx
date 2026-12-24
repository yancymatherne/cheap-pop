import { count, type PlayerId } from "@cheap-pop/core";
import { championTime, currentReign, reignDays } from "@cheap-pop/stats";
import { useReadySiteData } from "@/lib/data/site-data";
import { StatTileText, statTile } from "../stat-tile";

/**
 * A player's time with the title belt, as a full-width tile: "Champion · Day 5 of reign 5 ·
 * 83 days as champion in all · 7 days as number one contender", "Number one contender · 3
 * reigns · 5 days as champion · 58 days as number one contender", or "Never held it".
 */
export function TitleBeltTile({ player }: { player: PlayerId }) {
  const { reigns, latest, contenders, contender } = useReadySiteData();
  const time = championTime(reigns, player, latest);
  const current = currentReign(reigns);
  const reign = current?.player === player ? current : undefined;
  const days = count(time.days, "day");
  const contenderDays = contenders.filter((day) => day.player === player).length;
  const detail = [
    reign && `Day ${reignDays(reign, latest)} of reign ${time.reigns}`,
    !reign && contender === player && time.reigns > 0 && count(time.reigns, "reign"),
    time.reigns > 0 && `${days} as champion${reign ? " in all" : ""}`,
    contenderDays > 0 && `${count(contenderDays, "day")} as number one contender`,
  ].filter(Boolean);
  return (
    <div className={statTile(false, "col-span-2")}>
      <StatTileText
        label="Title belt"
        value={
          reign
            ? "Champion"
            : contender === player
              ? "Number one contender"
              : time.reigns > 0
                ? count(time.reigns, "reign")
                : "Never held it"
        }
        detail={detail.length > 0 ? detail.join(" · ") : undefined}
      />
    </div>
  );
}
