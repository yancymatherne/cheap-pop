import type { Metadata } from "next";
import { RiseAndFallPage } from "@/components/rise-and-fall/rise-and-fall-page";
import { previewMetadata } from "@/lib/page-preview";

export const metadata: Metadata = previewMetadata("riseAndFall");

export default function RiseAndFall() {
  return <RiseAndFallPage />;
}
