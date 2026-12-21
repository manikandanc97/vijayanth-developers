import { PageBannerSkeleton } from "@/components/shared/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectsLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading projects"
      className="min-h-dvh bg-background pt-(--header-height) lg:pt-(--header-height-lg)"
    >
      <PageBannerSkeleton />

      <section className="py-section">
        <div className="page-container">
          {/* Category filter pills: All, Ongoing, Completed, Upcoming */}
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

          {/* 3-column project card grid */}
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-border bg-card">
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="space-y-3 p-6">
                  <div className="flex items-center justify-between gap-2">
                    <Skeleton className="h-5 w-20 rounded-badge" />
                    <Skeleton className="h-4 w-16 rounded-badge" />
                  </div>
                  <Skeleton className="h-6 w-3/4 rounded-md" />
                  <Skeleton className="h-4 w-1/2 rounded-md" />
                  <div className="space-y-2 pt-1">
                    <Skeleton className="h-3.5 w-full rounded-md" />
                    <Skeleton className="h-3.5 w-4/5 rounded-md" />
                  </div>
                  <Skeleton className="mt-2 h-9 w-28 rounded-button" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
