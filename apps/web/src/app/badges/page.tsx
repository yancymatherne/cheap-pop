import type { Metadata } from "next";
import { BadgesPage } from "@/components/badges/badges-page";
import { previewMetadata } from "@/lib/page-preview";

export const metadata: Metadata = previewMetadata("badges");

export default function Badges() {
  return <BadgesPage />;
}
