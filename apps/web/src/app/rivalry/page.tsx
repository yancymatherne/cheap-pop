import type { Metadata } from "next";
import { Suspense } from "react";
import { RivalryPage } from "@/components/rivalry/rivalry-page";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.rivalry.title };

// One static page for every pair; `?a=` and `?b=` pick the two players in the browser, by slug.
export default function Rivalry() {
  return (
    <Suspense>
      <RivalryPage />
    </Suspense>
  );
}
