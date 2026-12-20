import { PageBannerSkeleton } from "@/components/shared/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function CareersLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading careers"
      className="min-h-dvh bg-background pt-(--header-height) lg:pt-(--header-height-lg)"
    >
      <PageBannerSkeleton />

      {/* Culture values section */}
      <section className="py-section">
        <div className="page-container">
          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-3 lg:col-span-7">
              <Skeleton className="h-3.5 w-24 rounded-badge" />
              <Skeleton className="h-10 w-80 max-w-full rounded-xl" />
            </div>
            <div className="space-y-2 lg:col-span-5">
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-5/6 rounded-md" />
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-4 rounded-xl border border-border bg-card p-8">
                <Skeleton className="h-4 w-8 rounded-badge" />
                <Skeleton className="h-6 w-2/3 rounded-md" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full rounded-md" />
                  <Skeleton className="h-4 w-5/6 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Job listings / empty-state container skeleton */}
      <section className="bg-secondary/45 py-section">
        <div className="page-container">
          <div className="space-y-3">
            <Skeleton className="h-3.5 w-24 rounded-badge bg-background/80" />
            <Skeleton className="h-10 w-64 rounded-xl bg-background/80" />
          </div>

          <div className="mt-10 grid gap-5">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="space-y-4 rounded-xl border border-border bg-card p-8">
                <Skeleton className="h-7 w-72 max-w-full rounded-lg" />
                <Skeleton className="h-4 w-64 rounded-badge" />
                <div className="space-y-2 pt-1">
                  <Skeleton className="h-4 w-full max-w-2xl rounded-md" />
                  <Skeleton className="h-4 w-4/5 max-w-xl rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
