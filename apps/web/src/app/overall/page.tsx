"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PAGES } from "@/lib/pages";

// The Overall page became Home: old links land there.
export default function Overall() {
  const router = useRouter();
  useEffect(() => router.replace(PAGES.boards.href), [router]);
  return null;
}
