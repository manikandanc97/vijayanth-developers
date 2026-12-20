import Link from "next/link";
import { revealIndex } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { PageBannerContent } from "@/types/content";

/* Breadcrumb banner shared by every inner page. The About page is the approved reference. */
export function PageBanner({
  content,
  leadClassName,
  animate = false,
}: {
  content: PageBannerContent;
  leadClassName?: string;
  animate?: boolean;
}) {
  return (
    <section aria-label={content.ariaLabel} className="bg-secondary">
      <div className="page-container py-section-sm">
        <div className="flex max-w-3xl flex-col items-start gap-3.5">
          <nav aria-label="Breadcrumb" className={animate ? "motion-hero-rise" : undefined}>
            <ol className="flex flex-wrap items-center gap-1 type-small">
              {content.breadcrumbs.map((crumb, index) => {
                const isLast = index === content.breadcrumbs.length - 1;

                return (
                  <li key={crumb.label} className="inline-flex items-center gap-1">
                    {index > 0 ? (
                      <span aria-hidden="true" className="px-1 text-muted-foreground">
                        /
                      </span>
                    ) : null}

                    {crumb.href && !isLast ? (
                      <Link
                        href={crumb.href}
                        className="rounded-sm font-medium text-primary transition-colors duration-(--duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span aria-current={isLast ? "page" : undefined} className="font-semibold text-electric">
                        {crumb.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          <h1
            className={cn("type-h1 text-primary", animate && "motion-hero-title")}
            style={animate ? revealIndex(1) : undefined}
          >
            {content.heading}
          </h1>

          <p
            className={cn(
              "type-lead max-w-none text-muted-foreground",
              animate && "motion-hero-rise",
              leadClassName
            )}
            style={animate ? revealIndex(2) : undefined}
          >
            {content.lead}
          </p>
        </div>
      </div>
    </section>
  );
}
