import type { StatsSection as StatsContent } from "@/types/content";
import { revealIndex } from "@/lib/motion";

export function StatsSection({ content }: { content: StatsContent }) {
  return (
    <section
      id={content.anchorId}
      aria-label={content.ariaLabel}
      className="scroll-mt-20 bg-primary py-8 text-primary-foreground md:py-11"
    >
      <div className="page-container">
        <ul className="grid grid-cols-1 divide-y divide-outline-forest md:grid-cols-3 md:divide-x md:divide-y-0">
          {content.items.map((item, index) => {
            const numericValue = /^\d+$/.test(item.value)

            return (
              <li
                key={item.id}
                data-reveal="stat"
                style={revealIndex(index)}
                className="flex flex-col items-center justify-center py-6 text-center first:pt-0 last:pb-0 md:px-6 md:py-1"
              >
                <span className="type-stat inline-flex items-baseline justify-center text-[clamp(2rem,1.52rem+1.92vw,3.2rem)] text-secondary">
                  <span
                    {...(numericValue
                      ? {
                          "data-count-to": Number(item.value),
                          "data-count-pad": item.value.length,
                        }
                      : {})}
                  >
                    {item.value}
                  </span>
                  {item.isMinimum ? "+" : null}
                </span>
                <span className="type-label mt-2.5 text-primary-foreground">
                  {item.label}
                </span>
                <p className="type-small mt-1 max-w-none text-primary-foreground/80">
                  {item.description}
                </p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  );
}
