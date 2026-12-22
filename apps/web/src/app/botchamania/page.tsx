import type { Metadata } from "next";
import { BotchamaniaPage } from "@/components/botchamania/botchamania-page";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.botchamania.title };

export default function Fails() {
  return <BotchamaniaPage />;
}
