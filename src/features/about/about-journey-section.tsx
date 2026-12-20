import Image from "next/image"
import { SectionHeading } from "@/components/shared/section-heading"
import { Badge } from "@/components/ui/badge"
import { revealIndex } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { AboutJourneySection as AboutJourneyContent } from "@/types/content"

export function AboutJourneySection({
  content,
  placeholderLabel,
}: {
  content: AboutJourneyContent
  placeholderLabel: string
}) {
  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-24 bg-secondary py-section text-foreground"
    >
      <div className="page-container">
        {/* Section Header */}
        <div className="mb-8 flex flex-col gap-4 lg:mb-10 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <SectionHeading
            id={`${content.anchorId}-heading`}
            eyebrow={content.eyebrow}
            heading={
              <>
                {content.headingLead}{" "}
                <em className="font-normal italic">{content.headingAccent}</em>
              </>
            }
            placeholder={Boolean(content.placeholder)}
            placeholderLabel={placeholderLabel}
            eyebrowClassName="text-electric"
            revealVariant="left"
            className="max-w-2xl [&>h2]:type-h1 [&>h2]:text-primary"
          />

          <p
            data-reveal="right"
            style={revealIndex(1)}
            className="type-body max-w-md text-muted-foreground text-pretty lg:pb-1"
          >
            {content.lead}
          </p>
        </div>

        {/* 65:35 Editorial Timeline Columns */}
        <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-[65fr_35fr] md:gap-x-4 lg:gap-x-6">
          {content.milestones.map((milestone, index) => {
            const isPrimaryColumn = index === 0
            const isElectric = milestone.badgeTone === "electric"

            return (
              <article key={milestone.id} className="flex flex-col">
                <div
                  data-image-reveal=""
                  style={revealIndex(index)}
                  className="relative h-[240px] w-full overflow-hidden rounded-card bg-background sm:h-[300px] md:h-[320px] lg:h-[380px]"
                >
                  <Image
                    src={milestone.image.src}
                    alt={milestone.image.alt}
                    fill
                    loading="lazy"
                    sizes={
                      isPrimaryColumn
                        ? "(min-width: 1280px) 780px, (min-width: 768px) 62vw, 100vw"
                        : "(min-width: 1280px) 420px, (min-width: 768px) 34vw, 100vw"
                    }
                    className="object-cover object-center"
                  />
                  {milestone.visualNote ? (
                    <Badge
                      variant="outline"
                      className="absolute top-4 left-4 border-primary-foreground/25 bg-foreground/70 text-primary-foreground/90 backdrop-blur-xs"
                    >
                      {milestone.visualNote}
                    </Badge>
                  ) : null}
                </div>

                {/* Timeline Track & Marker */}
                <div
                  data-reveal="subtle"
                  style={revealIndex(index + 1)}
                  className="relative mt-4 pt-6 md:mt-6"
                >
                  <div
                    aria-hidden="true"
                    data-reveal="line-x"
                    style={revealIndex(index)}
                    className={cn(
                      "hidden border-t border-border md:absolute md:top-1 md:left-0 md:block",
                      isPrimaryColumn ? "md:-right-4 lg:-right-6" : "md:right-0"
                    )}
                  />
                  <div className="mb-2 inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-2.5 shrink-0 rounded-full ring-4 ring-secondary md:absolute md:top-0 md:left-0 md:-translate-y-1/2",
                        isElectric ? "bg-electric" : "bg-primary"
                      )}
                    />
                    <span
                      className={cn(
                        "type-label",
                        isElectric ? "text-electric" : "text-primary"
                      )}
                    >
                      {milestone.badge}
                    </span>
                  </div>

                  <h3 className="mb-1.5 type-h3 text-balance text-foreground">
                    {milestone.title}
                  </h3>
                  <p
                    className={cn(
                      "type-body text-muted-foreground text-pretty",
                      isPrimaryColumn ? "max-w-xl" : "max-w-none"
                    )}
                  >
                    {milestone.description}
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
