import Link from "next/link";
import { Shell } from "@/components/shell";

// Exported as 404.html, which GitHub Pages serves for any address it does not have.
export default function NotFound() {
  return (
    <Shell>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
        <p className="text-sm text-muted-foreground">
          Nothing lives at this address.{" "}
          <Link href="/" className="underline underline-offset-2">
            Go to the boards
          </Link>
          .
        </p>
      </header>
    </Shell>
  );
}
