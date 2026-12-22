import type { Metadata } from "next";
import { HallOfFamePage } from "@/components/hall-of-fame/hall-of-fame-page";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.hallOfFame.title };

export default function HallOfFame() {
  return <HallOfFamePage />;
}
