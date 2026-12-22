import type { Metadata } from "next";
import { Suspense } from "react";
import { FeudPage } from "@/components/feud/feud-page";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.feud.title };

// One static page for every pair; `?a=` and `?b=` pick the two players in the browser, by slug.
export default function Feud() {
  return (
    <Suspense>
      <FeudPage />
    </Suspense>
  );
}
