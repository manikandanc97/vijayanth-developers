import Link from "next/link";
import { Building2, Home } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { buttonVariants } from "@/components/ui/button";
import { getSiteSettings } from "@/lib/data/content";

export default async function NotFound() {
  const settings = await getSiteSettings();

  return (
    <PageShell settings={settings} withRevealObserver={false}>
      <section className="flex min-h-[65vh] items-center bg-background py-section">
        <div className="page-container-narrow text-center">
          <p className="type-label text-electric">Error 404</p>
          <h1 className="mt-4 font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-6xl">
            This page could not be found
          </h1>
          <p className="mx-auto mt-5 max-w-lg type-lead text-muted-foreground">
            The address you followed may have moved or no longer exists. Return home or explore our
            latest residential and commercial developments.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className={buttonVariants({ variant: "default", size: "lg" })}>
              <Home aria-hidden data-icon="inline-start" />
              Back to Home
            </Link>
            <Link href="/projects" className={buttonVariants({ variant: "outline", size: "lg" })}>
              <Building2 aria-hidden data-icon="inline-start" />
              Explore Projects
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
