import { Skeleton } from "@/components/ui/skeleton";

/** Reusable warm-sand banner skeleton matching `PageBanner`. */
export function PageBannerSkeleton() {
  return (
    <section aria-hidden="true" className="bg-secondary">
      <div className="page-container py-section-sm">
        <div className="flex max-w-3xl flex-col items-start gap-3.5">
          <div className="flex items-center gap-2">
            <Skeleton className="h-3.5 w-12 rounded-badge bg-background/80" />
            <Skeleton className="h-3.5 w-2 rounded-badge bg-background/50" />
            <Skeleton className="h-3.5 w-20 rounded-badge bg-background/80" />
          </div>
          <Skeleton className="h-11 w-64 rounded-xl bg-background/80 sm:w-80" />
          <Skeleton className="h-5 w-full max-w-xl rounded-xl bg-background/70" />
        </div>
      </div>
    </section>
  );
}

/** Reusable Forest Green closing CTA band skeleton matching `ContactSection`. */
export function ContactCtaSkeleton() {
  return (
    <section aria-hidden="true" className="bg-primary py-section">
      <div className="page-container flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-4">
          <Skeleton className="h-3.5 w-28 rounded-badge bg-primary-foreground/15" />
          <Skeleton className="h-10 w-72 rounded-xl bg-primary-foreground/20 sm:w-96" />
          <Skeleton className="h-5 w-full max-w-lg rounded-xl bg-primary-foreground/15" />
        </div>
        <div className="flex flex-wrap gap-3">
          <Skeleton className="h-11 w-36 rounded-button bg-secondary/25" />
          <Skeleton className="h-11 w-32 rounded-button bg-primary-foreground/15" />
        </div>
      </div>
    </section>
  );
}

/**
 * Exact structural skeleton for `/services/[slug]`.
 * Shared between `src/app/services/[slug]/loading.tsx` and the inline `<Suspense>` fallback.
 */
export function ServiceDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading service details" className="bg-background">
      <PageBannerSkeleton />

      {/* Hero / overview split */}
      <section className="py-section">
        <div className="page-container grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-gutter">
          <div className="space-y-4 lg:col-span-7">
            <Skeleton className="h-3.5 w-28 rounded-badge" />
            <Skeleton className="h-12 w-full max-w-lg rounded-xl" />
            <Skeleton className="h-12 w-4/5 max-w-md rounded-xl" />
          </div>
          <div className="space-y-3 lg:col-span-5">
            <Skeleton className="h-4 w-full rounded-md" />
            <Skeleton className="h-4 w-11/12 rounded-md" />
            <Skeleton className="h-4 w-3/4 rounded-md" />
          </div>
          <Skeleton className="mt-2 aspect-16/9 w-full rounded-hero lg:col-span-12" />
        </div>
      </section>

      {/* Key features / process grid */}
      <section className="bg-secondary/35 py-section">
        <div className="page-container">
          <div className="max-w-xl space-y-3">
            <Skeleton className="h-3.5 w-24 rounded-badge bg-background/80" />
            <Skeleton className="h-10 w-64 rounded-xl bg-background/80" />
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-4 rounded-xl border border-border bg-card p-6">
                <Skeleton className="size-10 rounded-xl" />
                <Skeleton className="h-5 w-3/4 rounded-md" />
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-full rounded-md" />
                  <Skeleton className="h-3.5 w-5/6 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ accordion lines */}
      <section className="py-section">
        <div className="page-container-narrow">
          <div className="mb-8 space-y-3 text-center">
            <Skeleton className="mx-auto h-3.5 w-20 rounded-badge" />
            <Skeleton className="mx-auto h-9 w-64 rounded-xl" />
          </div>
          <div className="divide-y divide-border rounded-xl border border-border bg-card px-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-4 py-5">
                <Skeleton className="h-5 w-3/4 rounded-md" />
                <Skeleton className="size-5 shrink-0 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <ContactCtaSkeleton />
    </div>
  );
}

/**
 * Exact structural skeleton for `/projects/[slug]`.
 * Shared between `src/app/projects/[slug]/loading.tsx` and the inline `<Suspense>` fallback.
 */
export function ProjectDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading project details" className="bg-background">
      <PageBannerSkeleton />

      {/* Project showcase split */}
      <section className="py-section">
        <div className="page-container grid items-center gap-10 lg:grid-cols-[0.44fr_0.56fr] lg:gap-16">
          <div className="space-y-5">
            <Skeleton className="h-6 w-24 rounded-badge" />
            <Skeleton className="h-4 w-40 rounded-badge" />
            <div className="space-y-3">
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-11/12 rounded-md" />
              <Skeleton className="h-4 w-4/5 rounded-md" />
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Skeleton className="h-11 w-36 rounded-button" />
              <Skeleton className="h-11 w-40 rounded-button" />
            </div>
          </div>
          <Skeleton className="aspect-[4/3] w-full rounded-hero" />
        </div>
      </section>

      {/* Snapshot bar */}
      <section className="bg-primary py-8">
        <div className="page-container grid grid-cols-2 gap-6 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3 w-20 rounded-badge bg-primary-foreground/15" />
              <Skeleton className="h-6 w-32 rounded-md bg-primary-foreground/20" />
            </div>
          ))}
        </div>
      </section>

      {/* Specifications / highlights grid */}
      <section className="py-section">
        <div className="page-container">
          <div className="max-w-xl space-y-3">
            <Skeleton className="h-3.5 w-24 rounded-badge" />
            <Skeleton className="h-10 w-64 rounded-xl" />
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-3 rounded-xl border border-border bg-card p-6">
                <Skeleton className="size-9 rounded-lg" />
                <Skeleton className="h-5 w-2/3 rounded-md" />
                <Skeleton className="h-3.5 w-full rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery thumbnails */}
      <section className="bg-secondary/35 py-section">
        <div className="page-container">
          <Skeleton className="h-9 w-48 rounded-xl bg-background/80" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/3] w-full rounded-xl bg-background/80" />
            ))}
          </div>
        </div>
      </section>

      <ContactCtaSkeleton />
    </div>
  );
}
