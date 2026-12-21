import type { Metadata } from "next";
import { Suspense } from "react";
import { RivalryPage } from "@/components/rivalry/rivalry-page";

export const metadata: Metadata = { title: "Rivalry" };

// One static page for every pair; `?a=` and `?b=` pick the two players in the browser, by slug.
export default function Rivalry() {
  return (
    <Suspense>
      <RivalryPage />
    </Suspense>
  );
}
