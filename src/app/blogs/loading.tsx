import { PageBannerSkeleton } from "@/components/shared/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function BlogsLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading blog articles"
      className="min-h-dvh bg-background pt-(--header-height) lg:pt-(--header-height-lg)"
    >
      <PageBannerSkeleton />

      {/* Featured article skeleton */}
      <section className="py-section">
        <div className="page-container space-y-12">
          <div className="grid overflow-hidden rounded-xl border border-border bg-card lg:grid-cols-12">
            <Skeleton className="aspect-[16/10] w-full rounded-none lg:col-span-7 lg:aspect-auto lg:min-h-[340px]" />
            <div className="flex flex-col justify-center gap-4 p-8 lg:col-span-5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-5 w-20 rounded-badge" />
                <Skeleton className="h-4 w-28 rounded-badge" />
              </div>
              <Skeleton className="h-9 w-full rounded-lg" />
              <Skeleton className="h-9 w-4/5 rounded-lg" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-5/6 rounded-md" />
              </div>
              <Skeleton className="mt-2 h-10 w-32 rounded-button" />
            </div>
          </div>

          {/* Category pills */}
          <div className="flex flex-wrap gap-2.5">
            {["w-16", "w-24", "w-28", "w-24"].map((width, i) => (
              <Skeleton
                key={i}
                className={
                  i === 0
                    ? `h-10 ${width} rounded-button bg-secondary/75`
                    : `h-10 ${width} rounded-button bg-secondary/60`
                }
              />
            ))}
          </div>

          {/* Blog cards grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-border bg-card">
                <Skeleton className="aspect-16/10 w-full rounded-none" />
                <div className="space-y-3 p-6">
                  <div className="flex items-center justify-between gap-2">
                    <Skeleton className="h-5 w-20 rounded-badge" />
                    <Skeleton className="h-4 w-24 rounded-badge" />
                  </div>
                  <Skeleton className="h-6 w-full rounded-md" />
                  <Skeleton className="h-6 w-3/4 rounded-md" />
                  <div className="space-y-2 pt-1">
                    <Skeleton className="h-3.5 w-full rounded-md" />
                    <Skeleton className="h-3.5 w-5/6 rounded-md" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
