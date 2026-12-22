import type { Metadata } from "next";
import { BeltPage } from "@/components/belt/belt-page";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.belt.title };

export default function Belt() {
  return <BeltPage />;
}
