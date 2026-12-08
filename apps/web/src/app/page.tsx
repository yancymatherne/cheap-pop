import { buttonVariants } from "@/components/ui/button";

// Placeholder until the first real screen lands.
export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Cheap Pop</h1>
      <p className="text-muted-foreground">Daily puzzle scores, for the cheap pop.</p>
      <p className="text-sm text-muted-foreground">
        Nothing to see yet. The scoreboard is on its way.
      </p>
      <a
        className={buttonVariants({ variant: "outline" })}
        href="https://github.com/yancymatherne/cheap-pop"
      >
        Follow along on GitHub
      </a>
    </main>
  );
}
