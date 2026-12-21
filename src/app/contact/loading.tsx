import { PageBannerSkeleton } from "@/components/shared/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function ContactLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading contact page"
      className="min-h-dvh bg-background pt-(--header-height) lg:pt-(--header-height-lg)"
    >
      <PageBannerSkeleton />

      <section className="py-section">
        <div className="page-container grid gap-12 lg:grid-cols-[0.38fr_0.62fr] lg:gap-16">
          {/* Contact info / address cards */}
          <div className="space-y-4">
            <Skeleton className="h-3.5 w-24 rounded-badge" />
            <Skeleton className="h-10 w-64 rounded-xl" />
            <Skeleton className="h-4 w-full max-w-sm rounded-md" />
            <Skeleton className="h-4 w-4/5 max-w-xs rounded-md" />

            <div className="mt-9 grid gap-3 pt-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
                  <Skeleton className="mt-0.5 size-5 shrink-0 rounded-md" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-28 rounded-md" />
                    <Skeleton className="h-3.5 w-48 max-w-full rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Enquiry form fields & button */}
          <div className="rounded-xl border border-border bg-surface-raised p-6 sm:p-9">
            <Skeleton className="h-9 w-56 rounded-xl" />
            <Skeleton className="mt-3 h-4 w-full max-w-md rounded-md" />
            <div className="mt-8 grid gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-20 rounded-badge" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-24 rounded-badge" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-20 rounded-badge" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-28 rounded-badge" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </div>
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-24 rounded-badge" />
                <Skeleton className="h-32 w-full rounded-xl" />
              </div>
              <Skeleton className="mt-2 h-11 w-44 rounded-button bg-secondary/75" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
