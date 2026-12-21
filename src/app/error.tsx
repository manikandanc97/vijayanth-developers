"use client";

import Link from "next/link";
import { Home, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-dvh flex-1 items-center bg-background py-section">
      <div className="page-container-narrow text-center">
        <p className="type-label text-electric">Something went wrong</p>
        <h1 className="mt-4 font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          We hit an unexpected issue
        </h1>
        <p className="mx-auto mt-5 max-w-lg type-lead text-muted-foreground">
          We could not load this view right now. Please try again, or head back to the homepage to
          continue browsing.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Button type="button" variant="default" size="lg" onClick={reset}>
            <RotateCcw aria-hidden data-icon="inline-start" />
            Try Again
          </Button>
          <Link href="/" className={buttonVariants({ variant: "outline", size: "lg" })}>
            <Home aria-hidden data-icon="inline-start" />
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
