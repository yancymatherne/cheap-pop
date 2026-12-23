import type { Metadata } from "next";
import { RiseAndFallPage } from "@/components/rise-and-fall/rise-and-fall-page";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.riseAndFall.title };

export default function RiseAndFall() {
  return <RiseAndFallPage />;
}
