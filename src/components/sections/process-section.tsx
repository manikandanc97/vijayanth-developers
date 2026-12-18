import Image from "next/image"
import {
  ImageIcon,
  Layers,
  LayoutGrid,
  MapPin,
  ShieldCheck,
} from "lucide-react"
import { SectionHeading } from "@/components/sections/section-heading"
import { Badge } from "@/components/ui/badge"
import type {
  ProcessSection as ProcessContent,
  ProcessStepIcon,
} from "@/types/content"
import { revealIndex } from "@/lib/motion"

const STEP_ICONS: Record<ProcessStepIcon, typeof MapPin> = {
  study: MapPin,
  planning: LayoutGrid,
  execution: Layers,
  support: ShieldCheck,
}

export function ProcessSection({ content }: { content: ProcessContent }) {
  if (content.steps.length === 0) return null

  const hasRenderableImage = Boolean(content.image?.src)

  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-24 bg-secondary py-section"
    >
      <div className="page-container flex flex-col gap-12 lg:gap-14">
        {/* Top 40/60 split: vertically centered heading/copy on left, 16:9 visual on right */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[40fr_60fr] lg:gap-12 xl:gap-16">
          <SectionHeading
            id={`${content.anchorId}-heading`}
            eyebrow={content.eyebrow}
            heading={content.heading}
            lead={content.lead}
            placeholder={false}
            placeholderLabel=""
            revealVariant="left"
            className="[&>h2]:type-h1 [&>h2]:max-w-[12ch] [&>p:first-child]:text-muted-foreground [&>p:last-child]:type-body [&>p:last-child]:max-w-[42ch] [&>p:last-child]:text-muted-foreground"
          />

          {content.image ? (
            <div
              data-image-reveal=""
              className="relative aspect-video w-full overflow-hidden rounded-image border border-border bg-surface-raised"
            >
              {hasRenderableImage ? (
                <>
                  <Image
                    src={content.image.src}
                    alt={content.image.alt}
                    fill
                    loading="lazy"
                    sizes="(min-width: 1280px) 680px, (min-width: 1024px) 55vw, 100vw"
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
                </>
              ) : (
                <div
                  role="img"
                  aria-label={content.image.alt}
                  className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-muted/50 px-6 py-8 text-center"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-background text-muted-foreground"
                  >
                    <ImageIcon className="size-5" strokeWidth={1.6} />
                  </span>
                  <p className="type-label text-muted-foreground">
                    {content.visualNote ?? "Image Pending"}
                  </p>
                  <p className="type-small max-w-sm text-muted-foreground">
                    {content.image.alt}
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Bottom 4-column step cards with horizontal connectors on desktop */}
        {/* Sequential reveal: each card rises 100ms after the previous; its connector draws in after it. */}
        <ol className="grid grid-cols-1 gap-5 [--motion-stagger:100ms] sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {content.steps.map((step, index) => {
            const isLast = index === content.steps.length - 1
            const Icon = STEP_ICONS[step.icon]

            return (
              <li
                key={step.id}
                data-reveal="right"
                style={revealIndex(index)}
                className="interaction-card-lift relative flex flex-col rounded-card border border-border/70 bg-card p-6 shadow-xs"
              >
                {/* Desktop horizontal connector line bridging the gap between cards */}
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    data-reveal="line-x"
                    style={revealIndex(index)}
                    className="hidden h-px bg-border-strong/45 lg:block lg:absolute lg:top-11 lg:-right-6 lg:w-6"
                  />
                ) : null}

                {/* Top row: icon badge on left, step number on right */}
                <div className="flex items-center justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary"
                  >
                    <Icon className="size-[18px]" strokeWidth={1.6} />
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-sans text-xs font-semibold text-electric tabular-nums"
                  >
                    {step.stepNumber}
                  </span>
                </div>

                {/* Title & description */}
                <div className="mt-5 flex flex-1 flex-col gap-1.5">
                  <h3 className="font-sans text-[17px] font-semibold leading-snug tracking-[-0.005em] text-foreground">
                    {step.title}
                  </h3>
                  <p className="type-small max-w-none text-muted-foreground text-pretty">
                    {step.description}
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
