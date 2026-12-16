import { SectionHeading } from "@/components/sections/section-heading"
import type { SectionBase, ServiceItem } from "@/types/content"

/* Services as a ruled schedule (rows divided by hairlines), not a card grid. */
export function ServicesSection({
  content,
  services,
  placeholderLabel,
}: {
  content: SectionBase
  services: ServiceItem[]
  placeholderLabel: string
}) {
  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-20 bg-surface-sunken py-section"
    >
      <div className="page-container-wide">
        <SectionHeading
          id={`${content.anchorId}-heading`}
          heading={content.heading}
          lead={content.lead}
          placeholder={content.placeholder}
          placeholderLabel={placeholderLabel}
          className="max-w-3xl"
        />
        <ul className="mt-12 border-b border-border-strong md:mt-16">
          {services.map((service) => (
            <li
              key={service.id}
              className="grid gap-3 border-t border-border-strong py-8 md:grid-cols-12 md:gap-gutter md:py-10"
            >
              <h3 className="type-h3 md:col-span-5">{service.title}</h3>
              <p className="text-muted-foreground md:col-span-6 md:col-start-7 md:pt-1">
                {service.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
