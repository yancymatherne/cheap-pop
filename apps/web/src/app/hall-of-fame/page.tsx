import type { Metadata } from "next";
import { HallOfFamePage } from "@/components/hall-of-fame/hall-of-fame-page";

export const metadata: Metadata = { title: "Hall of fame" };

export default function HallOfFame() {
  return <HallOfFamePage />;
}
