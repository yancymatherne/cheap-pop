import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { AppNav } from "@/components/app-nav";
import { ThemeProvider, ThemeSwitch } from "@/components/theme-provider";
import "./globals.css";

// docs/design/README: Space Grotesk for headings and numbers, Inter for body text.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });

export const metadata: Metadata = {
  title: "Cheap Pop",
  description: "Daily puzzle scores, for the cheap pop.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes sets the theme class on <html> before React hydrates.
    <html
      lang="en"
      className={`font-sans ${inter.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      {/* Room at the bottom on phones for the fixed nav. */}
      <body className="relative flex min-h-dvh flex-col pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* On phones, where the nav is at the bottom, the theme sits at the page's top right. */}
          <ThemeSwitch className="absolute top-4 right-4 md:hidden" />
          {children}
          <AppNav />
        </ThemeProvider>
      </body>
    </html>
  );
}
