import type { Metadata } from "next";
import { CardPage } from "@/components/card/card-page";
import { previewMetadata } from "@/lib/page-preview";

export const metadata: Metadata = previewMetadata("card");

export default function Card() {
  return <CardPage />;
}
