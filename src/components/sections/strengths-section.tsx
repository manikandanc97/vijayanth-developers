import { SectionHeading } from "@/components/sections/section-heading"
import type { StrengthsSection as StrengthsContent } from "@/types/content"

/* Forest band. Items are parallel principles, so no numbering. */
export function StrengthsSection({
  content,
  placeholderLabel,
}: {
  content: StrengthsContent
  placeholderLabel: string
}) {
  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="dark scroll-mt-20 bg-background py-section text-foreground"
    >
      <div className="page-container-wide grid gap-12 lg:grid-cols-12 lg:gap-gutter">
        <SectionHeading
          id={`${content.anchorId}-heading`}
          heading={content.heading}
          lead={content.lead}
          placeholder={content.placeholder}
          placeholderLabel={placeholderLabel}
          className="lg:col-span-4"
        />
        <ul className="grid gap-x-gutter gap-y-10 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
          {content.items.map((item) => (
            <li key={item.id} className="flex flex-col gap-3 border-t border-border-strong pt-6">
              <h3 className="type-h4">{item.title}</h3>
              <p className="text-muted-foreground">{item.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
