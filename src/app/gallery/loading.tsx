import { PageBannerSkeleton } from "@/components/shared/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function GalleryLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading gallery"
      className="min-h-dvh bg-background pt-(--header-height) lg:pt-(--header-height-lg)"
    >
      <PageBannerSkeleton />

      <section className="py-section">
        <div className="page-container">
          <div className="max-w-3xl space-y-3">
            <Skeleton className="h-3.5 w-24 rounded-badge" />
            <Skeleton className="h-10 w-80 max-w-full rounded-xl" />
            <Skeleton className="h-5 w-full max-w-xl rounded-md" />
          </div>

          {/* Category filter tabs */}
          <div className="mt-10 flex flex-wrap gap-2.5">
            {["w-16", "w-28", "w-24", "w-28", "w-20"].map((width, i) => (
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

          {/* Responsive image grid skeleton matching exact card ratios */}
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-border bg-card">
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="space-y-2 p-4">
                  <Skeleton className="h-4 w-2/3 rounded-md" />
                  <Skeleton className="h-3 w-1/3 rounded-badge" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
