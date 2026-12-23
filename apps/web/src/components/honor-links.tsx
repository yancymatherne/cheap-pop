import { PAGES } from "@/lib/pages";
import { PageLinks } from "./page-links";

/** The honors: the pages under the Title tab, in the order the row shows them. */
export const HONOR_PAGES = [PAGES.belt, PAGES.hallOfFame, PAGES.badges, PAGES.botchamania];

/** The links between the honors, at the top of each. */
export function HonorLinks() {
  return <PageLinks label="Title" pages={HONOR_PAGES} />;
}
