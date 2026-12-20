import Image from "next/image"
import { Compass, Target } from "lucide-react"
import { SectionHeading } from "@/components/shared/section-heading"
import { Badge } from "@/components/ui/badge"
import { revealIndex } from "@/lib/motion"
import type {
  AboutVisionMissionIcon,
  AboutVisionMissionSection as AboutVisionMissionContent,
} from "@/types/content"

const VISION_MISSION_ICONS: Record<AboutVisionMissionIcon, typeof Compass> = {
  compass: Compass,
  target: Target,
}

export function AboutVisionMissionSection({
  content,
  placeholderLabel,
}: {
  content: AboutVisionMissionContent
  placeholderLabel: string
}) {
  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      data-draft-note={content.draftNote}
      className="scroll-mt-24 bg-background py-section text-foreground"
    >
      <div className="page-container">
        {/* Left-Aligned Section Header */}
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
          className="mb-8 max-w-2xl [&>h2]:type-h1 [&>h2]:text-primary"
        />

        {/* Unified 35:65 Split Panel */}
        <div className="grid grid-cols-1 overflow-hidden rounded-card bg-primary text-primary-foreground md:grid-cols-[35fr_65fr]">
          {/* Left (35%): Plotted Development Landscape Photograph */}
          <div
            data-image-reveal=""
            className="relative min-h-[260px] w-full overflow-hidden bg-secondary sm:min-h-[320px] md:min-h-full"
          >
            <Image
              src={content.image.src}
              alt={content.image.alt}
              fill
              loading="lazy"
              sizes="(min-width: 1280px) 420px, (min-width: 768px) 35vw, 100vw"
              className="object-cover object-center"
            />
            {content.visualNote ? (
              <Badge
                variant="outline"
                className="absolute top-4 left-4 border-primary-foreground/25 bg-foreground/70 text-primary-foreground/90 backdrop-blur-xs"
              >
                {content.visualNote}
              </Badge>
            ) : null}
          </div>

          {/* Right (65%): Solid Forest Green Content Area */}
          <div className="flex flex-col justify-center gap-6 p-6 sm:p-8 lg:gap-8 lg:p-12">
            {content.items.map((item, index) => {
              const Icon = VISION_MISSION_ICONS[item.icon]

              return (
                <div key={item.id} className="flex flex-col gap-6 lg:gap-8">
                  {index > 0 ? (
                    <div
                      aria-hidden="true"
                      data-reveal="line-x"
                      style={revealIndex(index)}
                      className="h-px w-full bg-primary-foreground/15"
                    />
                  ) : null}

                  <div
                    data-reveal="right"
                    style={revealIndex(index + 1)}
                    className="flex flex-col items-start gap-3.5"
                  >
                    <div className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-primary-foreground/25 text-primary-foreground/85"
                      >
                        <Icon className="size-5" strokeWidth={1.75} />
                      </span>
                      <span className="type-label text-secondary">
                        {item.eyebrow}
                      </span>
                    </div>

                    <h3 className="type-h3 text-pretty text-primary-foreground">
                      {item.heading}
                    </h3>

                    <p className="type-body max-w-none text-secondary text-pretty">
                      {item.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
