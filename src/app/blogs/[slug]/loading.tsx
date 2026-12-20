import { PageBannerSkeleton } from "@/components/shared/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function BlogDetailLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading article"
      className="min-h-dvh bg-background pt-(--header-height) lg:pt-(--header-height-lg)"
    >
      <PageBannerSkeleton />

      <article>
        <header className="py-section">
          <div className="page-container-narrow flex flex-col items-center text-center">
            <Skeleton className="h-6 w-24 rounded-badge" />
            <Skeleton className="mt-5 h-11 w-full max-w-xl rounded-xl" />
            <Skeleton className="mt-3 h-11 w-3/4 max-w-md rounded-xl" />
            <Skeleton className="mt-5 h-4 w-56 rounded-badge" />
          </div>
          <div className="page-container mt-10">
            <Skeleton className="aspect-16/9 w-full rounded-hero" />
          </div>
        </header>

        {/* Prose paragraph lines */}
        <div className="page-container-narrow pb-section">
          <div className="space-y-6 border-t border-border pt-9">
            {Array.from({ length: 3 }).map((_, group) => (
              <div key={group} className="space-y-3">
                {group > 0 ? <Skeleton className="mb-2 h-7 w-64 rounded-lg" /> : null}
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-11/12 rounded-md" />
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-4/5 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}
