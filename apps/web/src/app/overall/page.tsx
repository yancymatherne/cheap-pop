import type { Metadata } from "next";
import { Moved } from "@/components/moved";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.boards.title };

/** The Overall page became Home: old links land there. */
export default function OverallMoved() {
  return <Moved to={PAGES.boards} />;
}
