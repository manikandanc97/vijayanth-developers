import Image from "next/image"
import { Building2, LayoutGrid, MapPin } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { PlaceholderTag } from "@/components/ui/placeholder-tag"
import type {
  WhyVijayanthIcon,
  WhyVijayanthSection as WhyVijayanthContent,
} from "@/types/content"
import { revealIndex } from "@/lib/motion"

const FEATURE_ICONS: Record<WhyVijayanthIcon, typeof LayoutGrid> = {
  planning: LayoutGrid,
  region: MapPin,
  future: Building2,
}

export function WhyVijayanthSection({
  content,
  placeholderLabel,
}: {
  content: WhyVijayanthContent
  placeholderLabel: string
}) {
  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-20 bg-background py-section"
    >
      <div className="page-container grid grid-cols-1 items-center gap-8 lg:grid-cols-[45fr_55fr] lg:gap-14">
        {/* Left Column (45%): 4:5 Portrait Image + Floating Location Card */}
        <div data-image-reveal="" className="relative pb-5 sm:pr-4">
          <div data-parallax="" className="motion-parallax relative aspect-[4/5] w-full overflow-hidden rounded-hero bg-secondary">
            <Image
              src={content.image.src}
              alt={content.image.alt}
              fill
              loading="eager"
              sizes="(min-width: 1280px) 520px, (min-width: 1024px) 42vw, 100vw"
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

          <div
            data-reveal=""
            style={revealIndex(1)}
            className="absolute right-3 bottom-0 max-w-[280px] rounded-card border border-outline-forest/60 bg-primary px-6 py-4 text-primary-foreground shadow-md sm:right-0"
          >
            <p className="font-heading text-[22px] font-semibold leading-snug text-primary-foreground">
              {content.locationCard.title}
            </p>
            <p className="mt-0.5 type-small text-secondary">
              {content.locationCard.subtitle}
            </p>
          </div>
        </div>

        {/* Right Column (55%): Editorial Heading, Concise Intro & Vertical Features */}
        <div className="flex flex-col items-start gap-8">
          <div data-reveal="left" className="flex flex-col items-start gap-3.5">
            <PlaceholderTag show={Boolean(content.placeholder)}>
              {placeholderLabel}
            </PlaceholderTag>
            <p className="type-label text-primary">{content.eyebrow}</p>
            <h2
              id={`${content.anchorId}-heading`}
              className="type-h1 text-foreground text-balance"
            >
              {content.heading}
            </h2>
            {content.lead ? (
              <p className="type-lead max-w-xl text-muted-foreground text-pretty">
                {content.lead}
              </p>
            ) : null}
          </div>

          <ul className="flex w-full flex-col gap-6 pt-1">
            {content.features.map((feature, index) => {
              const Icon = FEATURE_ICONS[feature.icon]
              return (
                <li
                  key={feature.id}
                  data-reveal="right"
                  style={revealIndex(index + 1)}
                  className="interaction-icon-trigger flex items-start gap-4"
                >
                  <span
                    className="interaction-icon-color inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-electric"
                    aria-hidden="true"
                  >
                    <Icon className="size-5 shrink-0" strokeWidth={1.75} />
                  </span>
                  <div className="flex flex-col gap-1 pt-0.5">
                    <h3 className="type-h4 text-foreground">{feature.title}</h3>
                    <p className="type-body max-w-none text-muted-foreground text-pretty">
                      {feature.description}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
