import { Plus } from "lucide-react";
import { revealIndex } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { FaqItem } from "@/types/content";

/* Shared elevated architectural FAQ accordion (native <details>, keyboard accessible without JS). */
export function FaqAccordion({
  items,
  name,
  className,
  revealItems = false,
}: {
  items: FaqItem[];
  name: string;
  className?: string;
  revealItems?: boolean;
}) {
  return (
    <div className={cn("flex flex-col gap-3.5 [interpolate-size:allow-keywords]", className)}>
      {items.map((item, index) => (
        <details
          key={item.id}
          name={name}
          open={index === 0}
          data-reveal={revealItems ? "subtle" : undefined}
          style={revealItems ? revealIndex(index) : undefined}
          className="group/faq relative overflow-hidden rounded-card border border-border/80 bg-surface-raised shadow-xs transition-[border-color,box-shadow,background-color] duration-(--duration-interaction) ease-(--ease-standard) hover:border-outline-forest/45 hover:shadow-sm open:border-primary/30 open:shadow-sm [&::details-content]:h-0 [&::details-content]:overflow-clip [&::details-content]:transition-[height,content-visibility] [&::details-content]:duration-(--duration-slow) [&::details-content]:ease-(--ease-reveal) [&::details-content]:[transition-behavior:allow-discrete] open:[&::details-content]:h-auto"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-primary transition-transform duration-(--duration-interaction) ease-(--ease-reveal) group-open/faq:scale-y-100"
          />
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 marker:hidden focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring sm:gap-6 sm:px-7 sm:py-6 [&::-webkit-details-marker]:hidden">
            <span className="flex min-w-0 items-baseline gap-4 sm:gap-5">
              <span
                aria-hidden
                className="shrink-0 font-heading text-base font-semibold tabular-nums tracking-wide text-primary/45 transition-colors duration-(--duration-base) group-hover/faq:text-primary/75 group-open/faq:text-electric sm:text-lg"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="font-sans text-[1.0625rem] leading-snug font-semibold tracking-[-0.01em] text-primary transition-colors duration-(--duration-base) group-open/faq:text-foreground sm:text-[1.125rem]">
                {item.question}
              </span>
            </span>
            <span
              aria-hidden
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-secondary/70 text-primary transition-[rotate,background-color,color,border-color,box-shadow] duration-(--duration-interaction) ease-(--ease-reveal) group-hover/faq:border-outline-forest/50 group-hover/faq:bg-primary/10 group-open/faq:rotate-45 group-open/faq:border-primary group-open/faq:bg-primary group-open/faq:text-primary-foreground group-open/faq:shadow-xs group-open/faq:group-hover/faq:border-primary-hover group-open/faq:group-hover/faq:bg-primary-hover group-open/faq:group-hover/faq:text-primary-foreground sm:size-10"
            >
              <Plus className="size-4" />
            </span>
          </summary>
          <div className="px-5 pb-6 sm:px-7 sm:pb-7">
            <div className="border-t border-border/60 pt-4 sm:ml-9 sm:pt-5">
              <p className="max-w-2xl type-body text-pretty text-muted-foreground">{item.answer}</p>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

export function FaqList({ items, eyebrow, heading }: { items: FaqItem[]; eyebrow: string; heading: string }) {
  return (
    <section aria-labelledby="faq-heading" className="bg-secondary py-section">
      <div className="page-container grid gap-10 lg:grid-cols-[0.42fr_0.58fr] lg:items-start lg:gap-16">
        <div data-reveal="left" className="lg:sticky lg:top-32">
          <p className="type-label text-electric">{eyebrow}</p>
          <h2 id="faq-heading" className="mt-3 type-h2 text-primary">{heading}</h2>
        </div>
        <div data-reveal="right">
          <FaqAccordion items={items} name="faq-list" />
        </div>
      </div>
    </section>
  );
}
