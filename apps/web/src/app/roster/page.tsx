import type { Metadata } from "next";
import { RosterPage } from "@/components/roster/roster-page";
import { previewMetadata } from "@/lib/page-preview";

export const metadata: Metadata = previewMetadata("roster");

export default function Players() {
  return <RosterPage />;
}
