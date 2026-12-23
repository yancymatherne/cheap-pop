import { PAGES } from "@/lib/pages";
import { PageLinks } from "../page-links";

/** The pages under the Roster tab, in the order the row shows them. */
export const ROSTER_PAGES = [PAGES.roster, PAGES.feud];

/** The links between the Roster and Feud, at the top of each. */
export function RosterLinks() {
  return <PageLinks label={PAGES.roster.title} pages={ROSTER_PAGES} />;
}
