import type { Metadata } from "next";
import { HallOfFamePage } from "@/components/hall-of-fame/hall-of-fame-page";
import { previewMetadata } from "@/lib/page-preview";

export const metadata: Metadata = previewMetadata("hallOfFame");

export default function HallOfFame() {
  return <HallOfFamePage />;
}
