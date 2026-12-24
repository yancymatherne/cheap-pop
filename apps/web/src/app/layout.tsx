import type { Metadata } from "next";
import { SITE_OPEN_GRAPH } from "@/lib/page-preview";
import { Inter, Space_Grotesk } from "next/font/google";
import { AppNav } from "@/components/app-nav";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteDataProvider } from "@/lib/data/site-data";
import "./globals.css";

// docs/design/README: Space Grotesk for headings and numbers, Inter for body text.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });

export const metadata: Metadata = {
  // Each screen's name first: "The Card · Cheap Pop".
  title: { default: "Cheap Pop", template: "%s · Cheap Pop" },
  description: "Daily puzzle scores, boards and bragging rights for the group chat.",
  // Where the site lives, so a link preview's picture has a full address. Its picture is
  // opengraph-image.png beside this file, drawn from docs/design/link-preview. The main pages
  // have their own (lib/page-preview).
  metadataBase: new URL("https://yancymatherne.github.io"),
  openGraph: SITE_OPEN_GRAPH,
  twitter: { card: "summary_large_image" },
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
      <body className="flex min-h-dvh flex-col pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* The nav comes first, as it shows on wide screens, so keyboard order matches; the
              skip link, shown on focus, jumps past it. */}
          <a
            href="#content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:shadow"
          >
            Skip to content
          </a>
          <noscript>
            <p className="p-4 text-sm">Cheap Pop needs JavaScript to show the scores.</p>
          </noscript>
          <SiteDataProvider>
            <AppNav />
            {children}
          </SiteDataProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
