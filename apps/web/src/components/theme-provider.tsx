"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useSyncExternalStore, type ComponentProps } from "react";
import { cn } from "cn";
import { Monitor, Moon, Sun, SunMoon } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Light and dark follow the OS unless the visitor picks one; next-themes saves the choice. */
export function ThemeProvider(props: ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props} />;
}

interface Theme {
  theme: string;
  name: string;
  Icon: typeof Monitor;
}

// In the order the switch steps through them.
const THEMES: readonly [Theme, ...Theme[]] = [
  { theme: "system", name: "System", Icon: Monitor },
  { theme: "light", name: "Light", Icon: Sun },
  { theme: "dark", name: "Dark", Icon: Moon },
];

const subscribe = () => () => {};

/**
 * One round button that steps through System, Light and Dark, showing the current choice. In
 * the top bar on wide screens, and at the top right of the page on phones.
 */
export function ThemeSwitch({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  // The saved choice is only known in the browser: show a neutral icon on the server.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const index = THEMES.findIndex((option) => option.theme === theme);
  const current = mounted ? THEMES[index] : undefined;
  // After the last, or an unknown saved theme, comes the first.
  const next = THEMES[index + 1] ?? THEMES[0];
  const Icon = current?.Icon ?? SunMoon;
  return (
    <Button
      variant="outline"
      size="icon"
      // Looks 32 px; taps land in 44.
      className={cn("relative rounded-full after:absolute after:-inset-2", className)}
      aria-label={current ? `Theme: ${current.name}. Switch to ${next.name}` : "Theme"}
      onClick={() => setTheme(next.theme)}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}
