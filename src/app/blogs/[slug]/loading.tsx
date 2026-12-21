import { Skeleton } from "@/components/ui/skeleton";

export default function BlogDetailLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading article"
      className="min-h-dvh bg-background pt-(--header-height) lg:pt-(--header-height-lg)"
    >
      {/* Unified Editorial Header skeleton */}
      <div className="border-b border-secondary bg-secondary/35">
        <div className="page-container py-10 md:py-14">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-12 rounded-md" />
            <Skeleton className="h-4 w-12 rounded-md" />
            <Skeleton className="h-4 w-48 rounded-md" />
          </div>

          <div className="mt-6 max-w-4xl">
            <Skeleton className="h-6 w-32 rounded-badge" />
            <Skeleton className="mt-4 h-11 w-full max-w-2xl rounded-xl" />
            <Skeleton className="mt-2.5 h-11 w-3/4 max-w-xl rounded-xl" />
            <Skeleton className="mt-4 h-5 w-full max-w-3xl rounded-md" />
            <Skeleton className="mt-2 h-5 w-2/3 max-w-xl rounded-md" />

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-secondary pt-5">
              <div className="flex items-center gap-5">
                <div className="flex items-center gap-2">
                  <Skeleton className="size-8 rounded-full" />
                  <Skeleton className="h-4 w-36 rounded-md" />
                </div>
                <Skeleton className="h-4 w-28 rounded-md" />
                <Skeleton className="h-4 w-20 rounded-md" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-8 w-24 rounded-button" />
                <Skeleton className="h-8 w-20 rounded-button" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Cover Image skeleton */}
      <div className="page-container pt-8 md:pt-10">
        <Skeleton className="aspect-16/9 w-full rounded-xl md:aspect-21/9" />
      </div>

      {/* 2-Column Editorial Reading Layout skeleton */}
      <div className="page-container py-10 md:py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-12">
          {/* Main article column */}
          <div className="space-y-10">
            <div className="space-y-3">
              <Skeleton className="h-5 w-full rounded-md" />
              <Skeleton className="h-5 w-11/12 rounded-md" />
              <Skeleton className="h-5 w-4/5 rounded-md" />
            </div>

            {Array.from({ length: 2 }).map((_, sectionIdx) => (
              <div key={sectionIdx} className="space-y-4 border-t border-secondary pt-8">
                <Skeleton className="h-8 w-2/3 rounded-lg" />
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-11/12 rounded-md" />
                <Skeleton className="h-4 w-4/5 rounded-md" />
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {Array.from({ length: 4 }).map((_, cardIdx) => (
                    <div key={cardIdx} className="rounded-xl border border-secondary bg-surface-raised p-5">
                      <Skeleton className="h-5 w-3/4 rounded-md" />
                      <Skeleton className="mt-2 h-4 w-full rounded-md" />
                      <Skeleton className="mt-1.5 h-4 w-5/6 rounded-md" />
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Key takeaway callout skeleton */}
            <Skeleton className="h-32 w-full rounded-r-xl" />
          </div>

          {/* Sticky sidebar skeleton */}
          <div className="space-y-6">
            <div className="rounded-xl border border-secondary bg-surface-raised p-5">
              <Skeleton className="h-3 w-28 rounded-md" />
              <div className="mt-4 space-y-3">
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-5/6 rounded-md" />
                <Skeleton className="h-4 w-4/5 rounded-md" />
              </div>
            </div>
            <Skeleton className="h-56 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
