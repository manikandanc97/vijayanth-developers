import Image from "next/image"
import { SectionHeading } from "@/components/shared/section-heading"
import { Badge } from "@/components/ui/badge"
import type { AboutStorySection as AboutStoryContent } from "@/types/content"

export function AboutStorySection({
  content,
  placeholderLabel,
}: {
  content: AboutStoryContent
  placeholderLabel: string
}) {
  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-24 bg-background py-section text-foreground"
    >
      <div className="page-container">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-0">
          {/* Right Landscape Image (positioned toward right on tablet/desktop) */}
          <div
            data-image-reveal=""
            className="relative h-[260px] w-full overflow-hidden rounded-card bg-secondary sm:h-[340px] md:col-start-6 md:col-end-13 md:row-start-1 md:h-[420px] lg:col-start-5 lg:col-end-13 lg:h-[480px]"
          >
            <Image
              src={content.image.src}
              alt={content.image.alt}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1280px) 840px, (min-width: 768px) 66vw, 100vw"
              className="object-cover object-center"
            />
            {content.visualNote ? (
              <Badge
                variant="outline"
                className="absolute top-4 right-4 border-primary-foreground/25 bg-foreground/70 text-primary-foreground/90 backdrop-blur-xs"
              >
                {content.visualNote}
              </Badge>
            ) : null}
          </div>

          {/* Left Overlapping Ivory Content Panel */}
          <SectionHeading
            id={`${content.anchorId}-heading`}
            eyebrow={content.eyebrow}
            heading={
              <>
                {content.headingLead}
                <br />
                <em className="font-normal italic">{content.headingAccent}</em>
              </>
            }
            lead={content.description}
            placeholder={Boolean(content.placeholder)}
            placeholderLabel={placeholderLabel}
            eyebrowClassName="text-electric"
            revealVariant="left"
            className="relative z-10 bg-background md:col-start-1 md:col-end-7 md:row-start-1 md:rounded-card md:py-8 md:pr-8 lg:col-start-1 lg:col-end-6 lg:py-12 lg:pr-12 [&>h2]:type-h1 [&>h2]:text-primary [&>p:last-child]:max-w-lg"
          />
        </div>
      </div>
    </section>
  )
}
