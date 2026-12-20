import { Skeleton } from "@/components/ui/skeleton";

export default function HomeLoading() {
  return (
    <div aria-busy="true" aria-label="Loading homepage" className="min-h-dvh bg-background">
      {/* Full-bleed Forest Green hero skeleton */}
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="page-container flex min-h-[100svh] flex-col justify-between pt-24 pb-8 sm:pt-28 sm:pb-10 lg:pt-32 lg:pb-12">
          <div className="my-auto max-w-2xl space-y-6 py-6 lg:py-8">
            <Skeleton className="h-3.5 w-36 rounded-badge bg-secondary/25" />
            <div className="space-y-3">
              <Skeleton className="h-12 w-full max-w-xl rounded-xl bg-primary-foreground/20 sm:h-16" />
              <Skeleton className="h-12 w-4/5 max-w-md rounded-xl bg-primary-foreground/20 sm:h-16" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-5 w-full max-w-lg rounded-md bg-primary-foreground/15" />
              <Skeleton className="h-5 w-3/4 max-w-md rounded-md bg-primary-foreground/15" />
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Skeleton className="h-12 w-40 rounded-button bg-secondary/30" />
              <Skeleton className="h-12 w-36 rounded-button bg-primary-foreground/15" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-primary-foreground/15 pt-6">
            <Skeleton className="h-4 w-24 rounded-badge bg-primary-foreground/15" />
            <div className="flex gap-2">
              <Skeleton className="size-10 rounded-full bg-primary-foreground/15" />
              <Skeleton className="size-10 rounded-full bg-primary-foreground/15" />
            </div>
          </div>
        </div>
      </section>

      {/* Company Intro 2-column skeleton (75:25 image + Forest Green card) */}
      <section className="py-section">
        <div className="page-container flex flex-col gap-8">
          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <Skeleton className="h-3.5 w-28 rounded-badge" />
              <Skeleton className="h-11 w-full max-w-md rounded-xl" />
            </div>
            <div className="space-y-2 lg:col-span-5">
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-5/6 rounded-md" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Skeleton className="aspect-[16/10] w-full rounded-image lg:col-span-9 lg:aspect-auto lg:h-[400px]" />
            <div className="flex flex-col justify-between gap-6 rounded-card bg-primary p-6 lg:col-span-3 lg:h-[400px]">
              <Skeleton className="h-3 w-20 rounded-badge bg-primary-foreground/15" />
              <div className="space-y-3">
                <Skeleton className="h-7 w-full rounded-md bg-primary-foreground/20" />
                <Skeleton className="h-7 w-3/4 rounded-md bg-primary-foreground/20" />
                <Skeleton className="h-4 w-full rounded-md bg-primary-foreground/15" />
              </div>
              <Skeleton className="h-10 w-10 rounded-full bg-secondary/25" />
            </div>
          </div>
        </div>
      </section>

      {/* Highlights / Services 4-card grid */}
      <section className="bg-secondary/35 py-section">
        <div className="page-container">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div className="space-y-3">
              <Skeleton className="h-3.5 w-24 rounded-badge bg-background/80" />
              <Skeleton className="h-10 w-72 rounded-xl bg-background/80" />
            </div>
            <Skeleton className="h-11 w-36 rounded-button bg-background/80" />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-border bg-card">
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="space-y-3 p-5">
                  <Skeleton className="h-5 w-3/4 rounded-md" />
                  <Skeleton className="h-3.5 w-full rounded-md" />
                  <Skeleton className="h-3.5 w-5/6 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects 3-card grid */}
      <section className="py-section">
        <div className="page-container">
          <div className="mb-10 space-y-3">
            <Skeleton className="h-3.5 w-28 rounded-badge" />
            <Skeleton className="h-10 w-80 max-w-full rounded-xl" />
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-border bg-card">
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="space-y-3 p-6">
                  <Skeleton className="h-5 w-20 rounded-badge" />
                  <Skeleton className="h-6 w-3/4 rounded-md" />
                  <Skeleton className="h-4 w-1/2 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery strip */}
      <section className="bg-secondary/35 py-section">
        <div className="page-container">
          <div className="mb-8 space-y-3">
            <Skeleton className="h-3.5 w-20 rounded-badge bg-background/80" />
            <Skeleton className="h-10 w-64 rounded-xl bg-background/80" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/3] w-full rounded-xl bg-background/80" />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
