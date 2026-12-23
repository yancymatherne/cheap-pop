import { PAGES } from "@/lib/pages";
import { PageLinks } from "../page-links";

/** The pages under The Card tab, in the order the row shows them. */
export const CARD_PAGES = [PAGES.card, PAGES.riseAndFall];

/** The links between The Card and Rise and fall, at the top of each. */
export function CardLinks() {
  return <PageLinks label={PAGES.card.title} pages={CARD_PAGES} />;
}
