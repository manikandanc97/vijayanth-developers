import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/types/content";

/* Forest-highlight FAQ accordion (native <details>, keyboard accessible without JS). */
export function FaqList({ items, eyebrow, heading }: { items: FaqItem[]; eyebrow: string; heading: string }) {
  return (
    <section aria-labelledby="faq-heading" className="bg-secondary py-section">
      <div className="page-container grid gap-10 lg:grid-cols-[0.42fr_0.58fr] lg:gap-16">
        <div data-reveal="left">
          <p className="type-label text-electric">{eyebrow}</p>
          <h2 id="faq-heading" className="mt-3 type-h2 text-primary">{heading}</h2>
        </div>
        <div className="divide-y divide-border border-y border-border" data-reveal="right">
          {items.map((item) => (
            <details key={item.id} className="group/faq py-1 open:bg-primary open:text-primary-foreground">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 font-medium marker:hidden focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-ring sm:px-6">
                <span>{item.question}</span>
                <ChevronDown aria-hidden className="size-5 shrink-0 transition-transform duration-(--duration-interaction) group-open/faq:rotate-180" />
              </summary>
              <div className="px-4 pb-5 sm:px-6">
                <p className="type-small text-primary-foreground/85">{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
