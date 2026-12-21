import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Building2, LayoutGrid, MapPin } from "lucide-react"
import { SectionHeading } from "@/components/shared/section-heading"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { AboutValueIcon, IntroSection as IntroContent } from "@/types/content"
import { revealIndex } from "@/lib/motion"

const VALUE_ICONS: Record<AboutValueIcon, typeof LayoutGrid> = {
  land: LayoutGrid,
  location: MapPin,
  building: Building2,
}

const VALUE_ALIGNMENTS = [
  "md:justify-start",
  "md:justify-center",
  "md:justify-end",
] as const

export function IntroSection({
  content,
  placeholderLabel,
}: {
  content: IntroContent
  placeholderLabel: string
}) {
  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-20 bg-background py-section"
    >
      <div className="page-container flex flex-col gap-8">
        {/* Top eyebrow, editorial serif heading, and concise intro */}
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <SectionHeading
            id={`${content.anchorId}-heading`}
            eyebrow={content.eyebrow}
            heading={content.heading}
            placeholder={Boolean(content.placeholder)}
            placeholderLabel={placeholderLabel}
            eyebrowClassName="text-electric"
            revealVariant="left"
            className="lg:col-span-7 [&>h2]:type-h1 [&>h2]:max-w-[18ch]"
          />
          <div
            data-reveal="right"
            style={revealIndex(1)}
            className="flex flex-col items-start gap-2.5 lg:col-span-5 lg:pb-1"
          >
            <p className="type-body max-w-none text-muted-foreground">
              {content.description}
            </p>
          </div>
        </div>

        {/* 75:25 landscape visual + Forest Green vision card (equal 400px height on desktop) */}
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div
            data-image-reveal=""
            className="relative aspect-[16/10] overflow-hidden rounded-image bg-secondary lg:col-span-9 lg:aspect-auto lg:h-[400px]"
          >
            <Image
              src={content.image.src}
              alt={content.image.alt}
              fill
              loading="lazy"
              sizes="(min-width: 1280px) 860px, (min-width: 1024px) 72vw, 100vw"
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
            data-reveal="right"
            style={revealIndex(1)}
            className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-card bg-primary p-6 text-primary-foreground lg:col-span-3 lg:h-[400px]"
          >
            {/* Subtle architectural line-art watermark */}
            <svg
              className="pointer-events-none absolute -top-6 -right-10 h-[220px] w-[220px] text-secondary/10"
              viewBox="0 0 240 240"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              aria-hidden="true"
            >
              <circle cx="120" cy="120" r="108" />
              <circle cx="120" cy="120" r="82" strokeDasharray="4 6" />
              <circle cx="120" cy="120" r="52" />
              <rect x="64" y="64" width="112" height="112" strokeOpacity="0.7" />
              <polygon points="120,28 212,120 120,212 28,120" strokeOpacity="0.55" />
              <path d="M120 12 L120 228 M12 120 L228 120" strokeOpacity="0.45" />
            </svg>

            <div className="relative z-10 flex items-center justify-between">
              <span
                className="inline-flex size-12 items-center justify-center rounded-full border border-outline-forest text-secondary"
                aria-hidden="true"
              >
                <Building2 className="size-6 shrink-0" strokeWidth={1.75} />
              </span>
            </div>

            <div className="relative z-10 flex flex-col gap-2 border-t border-outline-forest pt-4">
              <span className="type-label text-secondary">
                {content.vision.eyebrow}
              </span>
              <p className="font-heading text-[28px] font-semibold leading-[1.18] text-primary-foreground text-balance">
                {content.vision.heading}
              </p>
              <div className="flex items-end gap-3">
                <p className="type-body min-w-0 flex-1 text-secondary">
                  {content.vision.description}
                </p>
                <Link
                  href={content.action.href}
                  aria-label={content.action.label}
                  className="interaction-icon-trigger relative inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-secondary/70 bg-transparent text-secondary transition-[color,background-color,border-color] duration-(--duration-base) ease-(--ease-standard) after:absolute after:-inset-1.5 after:rounded-full hover:border-secondary hover:bg-secondary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                >
                  <ArrowUpRight
                    className="interaction-icon-northeast size-4"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Three core values: left, center, right aligned on desktop */}
        <div className="grid w-full grid-cols-1 items-center gap-6 border-t border-border pt-6 md:grid-cols-3">
          {content.values.map((value, index) => {
            const Icon = VALUE_ICONS[value.icon]
            const alignment = VALUE_ALIGNMENTS[index] ?? "md:justify-start"

            return (
              <div
                key={value.id}
                data-reveal="right"
                style={revealIndex(index + 1)}
                className={cn("flex items-center justify-start", alignment)}
              >
                <div className="inline-flex items-center gap-3">
                  <Icon
                    className="size-7 shrink-0 text-electric"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <h3 className="font-sans text-base font-semibold leading-6 tracking-[0.01em] text-foreground">
                    {value.label}
                  </h3>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
