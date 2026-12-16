"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// The Overall page became Home: old links land there.
export default function Overall() {
  const router = useRouter();
  useEffect(() => router.replace("/"), [router]);
  return null;
}
