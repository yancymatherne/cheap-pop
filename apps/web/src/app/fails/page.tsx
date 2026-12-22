import type { Metadata } from "next";
import { FailsPage } from "@/components/fails/fails-page";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.fails.title };

export default function Fails() {
  return <FailsPage />;
}
