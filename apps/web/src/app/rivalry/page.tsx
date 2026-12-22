import type { Metadata } from "next";
import { Moved } from "@/components/moved";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.feud.title };

/** The page's old path, from before its wrestling name (CH-163). */
export default function RivalryMoved() {
  return <Moved to={PAGES.feud} />;
}
