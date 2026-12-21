import { Skeleton } from "@/components/ui/skeleton";

export default function AdminBlogsLoading() {
  return (
    <div aria-busy="true" aria-label="Loading blogs editor" className="flex flex-1 flex-col pb-8">
      <div className="flex flex-1 flex-col gap-5 lg:flex-row lg:items-start lg:gap-8">
        {/* Left pane: 4-item Sections nav skeleton */}
        <aside className="lg:sticky lg:top-24 lg:w-60 lg:shrink-0 lg:self-start">
          <Skeleton className="mb-2.5 ml-3 hidden h-3 w-16 rounded-badge lg:block" />
          <div className="flex gap-2 overflow-hidden lg:flex-col lg:gap-1">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton
                key={i}
                className={
                  i === 0
                    ? "h-10 w-36 shrink-0 rounded-button bg-primary/15 lg:w-full"
                    : "h-10 w-32 shrink-0 rounded-button lg:w-full"
                }
              />
            ))}
          </div>
        </aside>

        {/* Right pane: Articles list card skeleton */}
        <div className="min-w-0 flex-1 rounded-2xl border border-primary/10 bg-background p-6 md:p-8">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-primary/10 pb-5">
            <div className="space-y-2">
              <Skeleton className="h-7 w-32 rounded-lg" />
              <Skeleton className="h-4 w-72 max-w-full rounded-md" />
            </div>
          </div>

          <div className="space-y-5">
            {/* Count + New Article button */}
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-4 w-36 rounded-md" />
              <Skeleton className="h-8 w-28 rounded-button bg-primary/15" />
            </div>

            {/* Search bar + category filter pills */}
            <div className="space-y-3 rounded-xl border border-secondary bg-surface-raised p-4">
              <Skeleton className="h-9 w-full rounded-xl" />
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-6 w-24 rounded-full" />
                ))}
              </div>
            </div>

            {/* Thumbnail article row skeletons */}
            <div className="grid gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-center gap-4 rounded-xl border border-secondary bg-surface-raised p-3.5"
                >
                  <Skeleton className="h-11 w-16 shrink-0 rounded-lg" />
                  <div className="min-w-48 flex-1 space-y-2">
                    <Skeleton className="h-5 w-64 max-w-full rounded-md" />
                    <Skeleton className="h-3.5 w-80 max-w-full rounded-md" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-badge" />
                  <div className="flex items-center gap-1.5">
                    <Skeleton className="size-8 rounded-button" />
                    <Skeleton className="h-8 w-16 rounded-button" />
                    <Skeleton className="size-8 rounded-button" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
