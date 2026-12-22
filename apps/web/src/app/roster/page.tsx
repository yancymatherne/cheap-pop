import type { Metadata } from "next";
import { RosterPage } from "@/components/roster/roster-page";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.roster.title };

export default function Players() {
  return <RosterPage />;
}
