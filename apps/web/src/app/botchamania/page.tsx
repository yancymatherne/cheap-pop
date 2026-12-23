import type { Metadata } from "next";
import { BotchamaniaPage } from "@/components/botchamania/botchamania-page";
import { previewMetadata } from "@/lib/page-preview";

export const metadata: Metadata = previewMetadata("botchamania");

export default function Fails() {
  return <BotchamaniaPage />;
}
