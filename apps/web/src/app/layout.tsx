import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { ThemeProvider, ThemeSwitch } from "@/components/theme-provider";
import { cn } from "@/lib/utils";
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
      className={cn("font-sans", inter.variable, spaceGrotesk.variable)}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <footer className="mx-auto w-full max-w-2xl p-4 sm:p-6">
            <ThemeSwitch />
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
