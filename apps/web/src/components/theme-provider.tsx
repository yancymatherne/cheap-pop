"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useSyncExternalStore, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";

/** Light and dark follow the OS unless the visitor picks one; next-themes saves the choice. */
export function ThemeProvider(props: ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props} />;
}

const THEMES = [
  { theme: "system", name: "System" },
  { theme: "light", name: "Light" },
  { theme: "dark", name: "Dark" },
];

const subscribe = () => () => {};

/** System / Light / Dark. Until the app shell (#126) gives it a place, it sits in the footer. */
export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  // The saved choice is only known in the browser: render no selection on the server.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return (
    <fieldset className="flex items-center gap-2">
      <legend className="sr-only">Theme</legend>
      {THEMES.map((option) => {
        const selected = mounted && option.theme === theme;
        return (
          <Button
            key={option.theme}
            size="sm"
            variant={selected ? "default" : "outline"}
            aria-pressed={selected}
            onClick={() => setTheme(option.theme)}
          >
            {option.name}
          </Button>
        );
      })}
    </fieldset>
  );
}
