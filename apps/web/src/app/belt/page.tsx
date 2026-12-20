import type { Metadata } from "next";
import { BeltPage } from "@/components/belt/belt-page";

export const metadata: Metadata = { title: "Title belt" };

export default function Belt() {
  return <BeltPage />;
}
