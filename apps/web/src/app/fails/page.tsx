import type { Metadata } from "next";
import { FailsPage } from "@/components/fails/fails-page";

export const metadata: Metadata = { title: "Group fails" };

export default function Fails() {
  return <FailsPage />;
}
