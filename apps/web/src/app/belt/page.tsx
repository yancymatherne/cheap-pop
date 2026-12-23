import type { Metadata } from "next";
import { BeltPage } from "@/components/belt/belt-page";
import { previewMetadata } from "@/lib/page-preview";

export const metadata: Metadata = previewMetadata("belt");

export default function Belt() {
  return <BeltPage />;
}
