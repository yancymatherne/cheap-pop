import type { Metadata } from "next";
import { BadgesPage } from "@/components/badges/badges-page";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.badges.title };

export default function Badges() {
  return <BadgesPage />;
}
