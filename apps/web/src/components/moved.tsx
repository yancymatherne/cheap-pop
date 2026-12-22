"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { Page } from "@/lib/pages";
import { Shell } from "./shell";

/**
 * A page's old path, after the page was renamed: it opens `to` in its place, with the same
 * query and anchor, so an old link still leads to the same view. The site is static, so this
 * happens in the browser; the link is there until it does.
 */
export function Moved({ to }: { to: Page }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(`${to.href}${window.location.search}${window.location.hash}`);
  }, [router, to]);
  return (
    <Shell>
      <p className="text-sm text-muted-foreground">
        This page is now <Link href={to.href}>{to.title}</Link>.
      </p>
    </Shell>
  );
}
