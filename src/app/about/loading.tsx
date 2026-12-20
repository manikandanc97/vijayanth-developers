import { PageBannerSkeleton } from "@/components/shared/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function AboutLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading about page"
      className="min-h-dvh bg-background pt-(--header-height) lg:pt-(--header-height-lg)"
    >
      <PageBannerSkeleton />

      {/* Story / editorial split section */}
      <section className="py-section">
        <div className="page-container grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <Skeleton className="aspect-[4/3] w-full rounded-hero lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <Skeleton className="h-3.5 w-24 rounded-badge" />
            <Skeleton className="h-10 w-4/5 rounded-xl" />
            <div className="space-y-2.5 pt-2">
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-11/12 rounded-md" />
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-3/4 rounded-md" />
            </div>
          </div>
        </div>
      </section>

      {/* Journey / metrics strip */}
      <section className="bg-secondary/35 py-section">
        <div className="page-container space-y-10">
          <div className="max-w-xl space-y-3">
            <Skeleton className="h-3.5 w-24 rounded-badge bg-background/80" />
            <Skeleton className="h-10 w-64 rounded-xl bg-background/80" />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-3 rounded-xl border border-border bg-card p-6">
                <Skeleton className="h-8 w-20 rounded-md" />
                <Skeleton className="h-5 w-3/4 rounded-md" />
                <Skeleton className="h-4 w-full rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values / commitments grid */}
      <section className="py-section">
        <div className="page-container">
          <div className="mb-10 max-w-xl space-y-3">
            <Skeleton className="h-3.5 w-28 rounded-badge" />
            <Skeleton className="h-10 w-72 rounded-xl" />
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-4 rounded-xl border border-border bg-card p-8">
                <Skeleton className="size-11 rounded-xl" />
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
    </div>
  );
}
