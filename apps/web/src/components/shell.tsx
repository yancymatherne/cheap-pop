import { cn } from "cn";

/** A screen's main column: one width for reading, `wide` for Home's leaderboard. */
export function Shell({ wide = false, children }: { wide?: boolean; children: React.ReactNode }) {
  return (
    <main
      className={cn(
        "mx-auto flex w-full flex-1 flex-col gap-6 p-4 sm:p-6",
        wide ? "max-w-2xl" : "max-w-xl",
      )}
    >
      {children}
    </main>
  );
}
