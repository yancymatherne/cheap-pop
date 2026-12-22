import type { Metadata } from "next";
import { CardPage } from "@/components/card/card-page";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.card.title };

export default function Card() {
  return <CardPage />;
}
