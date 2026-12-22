import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/shell";
import { PageHeader } from "@/components/page-header";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: "Page not found" };

// Exported as 404.html, which GitHub Pages serves for any address it does not have.
export default function NotFound() {
  return (
    <Shell>
      <PageHeader
        title="Page not found"
        subtitle={
          <>
            Nothing lives at this address.{" "}
            <Link href={PAGES.boards.href} className="underline underline-offset-2">
              Go to the boards
            </Link>
            .
          </>
        }
      />
    </Shell>
  );
}
