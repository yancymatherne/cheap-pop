import type { Metadata } from "next";
import { CardPage } from "@/components/card/card-page";

export const metadata: Metadata = { title: "The Card" };

export default function Card() {
  return <CardPage />;
}
