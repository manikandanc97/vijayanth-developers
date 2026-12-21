import { Skeleton } from "@/components/ui/skeleton";

/** Forest Green sticky sidebar skeleton matching `AdminSidebar` (zero flicker on mount). */
export function AdminSidebarSkeleton() {
  return (
    <aside
      aria-hidden="true"
      className="hidden h-dvh w-64 shrink-0 flex-col gap-6 bg-primary px-4 pt-6 pb-14 lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex"
    >
      <div className="space-y-1.5 px-3 py-1">
        <Skeleton className="h-7 w-28 rounded-md bg-primary-foreground/20" />
        <Skeleton className="h-3 w-20 rounded-badge bg-primary-foreground/15" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton
            key={i}
            className={
              i === 0
                ? "h-10 w-full rounded-button bg-secondary/25"
                : "h-10 w-full rounded-button bg-primary-foreground/10"
            }
          />
        ))}
      </div>
      <Skeleton className="mx-3 h-8 w-44 rounded-md bg-primary-foreground/10" />
    </aside>
  );
}

/** Sticky top bar skeleton matching `AdminTopBar`. */
export function AdminTopBarSkeleton() {
  return (
    <header
      aria-hidden="true"
      className="sticky top-0 z-30 flex h-16 w-full shrink-0 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur md:px-8"
    >
      <Skeleton className="h-7 w-40 rounded-md" />
      <div className="ml-auto flex shrink-0 items-center gap-2.5 sm:gap-3">
        <Skeleton className="hidden h-8 w-32 rounded-button sm:block" />
        <Skeleton className="h-8 w-24 rounded-button" />
      </div>
    </header>
  );
}

/** Page intro skeleton matching `AdminPageIntro`. */
export function AdminPageIntroSkeleton({ withAction = false }: { withAction?: boolean }) {
  return (
    <div aria-hidden="true" className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-2.5">
        <Skeleton className="h-3 w-20 rounded-badge" />
        <Skeleton className="h-9 w-52 rounded-xl" />
        <Skeleton className="h-4 w-full max-w-md rounded-md" />
      </div>
      {withAction ? <Skeleton className="h-9 w-32 rounded-button" /> : null}
    </div>
  );
}

/**
 * Exact two-pane CMS editor skeleton matching `SectionEditorShell`.
 * Left pane: sticky section nav pills.
 * Right pane: section header + `Edit Section` button + field blocks & image preview card.
 */
export function AdminTwoPaneSkeleton({
  sectionCount = 6,
  withSwitcher = false,
  showImage = true,
  withIntro = true,
}: {
  sectionCount?: number;
  withSwitcher?: boolean;
  showImage?: boolean;
  withIntro?: boolean;
}) {
  return (
    <div aria-busy="true" aria-label="Loading editor" className="flex flex-1 flex-col pb-12">
      {withIntro ? <AdminPageIntroSkeleton /> : null}

      {/* Optional horizontal pill switcher (e.g. Services selector) */}
      {withSwitcher ? (
        <div className="mb-5 flex flex-wrap gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-36 rounded-button" />
          ))}
        </div>
      ) : null}

      <div className="flex flex-1 flex-col gap-5 lg:flex-row lg:items-start lg:gap-8">
        {/* Left section pane */}
        <aside className="lg:sticky lg:top-24 lg:w-60 lg:shrink-0 lg:self-start">
          <Skeleton className="mb-2.5 ml-3 hidden h-3 w-16 rounded-badge lg:block" />
          <div className="flex gap-1.5 overflow-hidden lg:flex-col">
            {Array.from({ length: sectionCount }).map((_, i) => (
              <Skeleton
                key={i}
                className={
                  i === 0
                    ? "h-10 w-36 shrink-0 rounded-xl bg-primary/15 lg:w-full"
                    : "h-10 w-32 shrink-0 rounded-xl lg:w-full"
                }
              />
            ))}
          </div>
        </aside>

        {/* Right content pane */}
        <div className="min-w-0 flex-1 rounded-card border border-border bg-card p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
            <div className="space-y-2">
              <Skeleton className="h-7 w-48 rounded-lg" />
              <Skeleton className="h-4 w-72 max-w-full rounded-md" />
            </div>
            <Skeleton className="h-9 w-32 shrink-0 rounded-button" />
          </div>

          <div className="mt-6 grid gap-6">
            {/* Label + value lines */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Skeleton className="h-3 w-20 rounded-badge" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-24 rounded-badge" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            </div>

            <div className="space-y-2">
              <Skeleton className="h-3 w-28 rounded-badge" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>

            <div className="space-y-2">
              <Skeleton className="h-3 w-24 rounded-badge" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>

            {/* Image preview card matching <AdminImageField /> */}
            {showImage ? (
              <div className="space-y-2">
                <Skeleton className="h-3 w-24 rounded-badge" />
                <Skeleton className="h-44 w-full rounded-xl" />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Exact skeleton for `/admin` Dashboard. */
export function AdminDashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard" className="pb-12">
      <AdminPageIntroSkeleton />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col gap-3 rounded-card border border-border bg-card p-6"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-20 rounded-badge" />
              <Skeleton className="size-10 rounded-full" />
            </div>
            <Skeleton className="h-12 w-16 rounded-lg" />
            <Skeleton className="h-3.5 w-full max-w-[180px] rounded-md" />
          </div>
        ))}
      </div>

      <section className="mt-10 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-card border border-border bg-card p-6 md:p-8">
          <Skeleton className="h-7 w-36 rounded-lg" />
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-input border border-border bg-surface-raised px-4 py-3"
              >
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <Skeleton className="h-4 flex-1 rounded-md" />
                <Skeleton className="size-4 shrink-0 rounded-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col justify-between gap-6 rounded-card bg-primary p-6 md:p-8">
          <div className="space-y-3">
            <Skeleton className="h-3 w-24 rounded-badge bg-primary-foreground/15" />
            <Skeleton className="h-7 w-full rounded-lg bg-primary-foreground/20" />
            <Skeleton className="h-7 w-3/4 rounded-lg bg-primary-foreground/20" />
          </div>
          <Skeleton className="h-9 w-36 rounded-button bg-secondary/25" />
        </div>
      </section>
    </div>
  );
}

/** Exact skeleton for `/admin/projects` and `/admin/blogs`. */
export function AdminListEditorSkeleton({
  showThumb = false,
  withEditor = false,
  itemCount = 4,
}: {
  showThumb?: boolean;
  withEditor?: boolean;
  itemCount?: number;
}) {
  return (
    <div aria-busy="true" aria-label="Loading list" className="grid gap-8 pb-12">
      <div>
        <AdminPageIntroSkeleton withAction />
        <ul className="grid gap-3">
          {Array.from({ length: itemCount }).map((_, i) => (
            <li
              key={i}
              className="flex flex-wrap items-center gap-4 rounded-card border border-border bg-card p-4"
            >
              {showThumb ? <Skeleton className="size-16 shrink-0 rounded-image" /> : null}
              <div className="min-w-48 flex-1 space-y-2">
                <Skeleton className="h-6 w-52 rounded-md" />
                <Skeleton className="h-3.5 w-72 max-w-full rounded-md" />
              </div>
              <Skeleton className="h-6 w-20 rounded-badge" />
              <div className="flex items-center gap-1.5">
                <Skeleton className="h-8 w-20 rounded-button" />
                <Skeleton className="size-8 rounded-button" />
              </div>
            </li>
          ))}
        </ul>
      </div>

      {withEditor ? <AdminTwoPaneSkeleton sectionCount={5} showImage={false} withIntro={false} /> : null}
    </div>
  );
}

/** Centered branded login card skeleton matching `/admin/login`. */
export function AdminLoginSkeleton() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading sign in"
      className="flex flex-1 items-center justify-center bg-background px-4 py-16"
    >
      <div className="w-full max-w-md rounded-card border border-border bg-card p-8 shadow-md md:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <Skeleton className="mb-4 size-18 rounded-full" />
          <Skeleton className="h-3 w-20 rounded-badge" />
          <Skeleton className="mt-2.5 h-8 w-52 rounded-lg" />
          <Skeleton className="mt-2 h-4 w-56 rounded-md" />
        </div>
        <div className="grid gap-5">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-16 rounded-badge" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-20 rounded-badge" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
          <Skeleton className="mt-1 h-11 w-full rounded-button bg-primary/20" />
        </div>
      </div>
    </main>
  );
}
