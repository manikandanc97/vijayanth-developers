import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  Building,
  ClipboardCheck,
  Compass,
  DraftingCompass,
  FileCheck,
  Footprints,
  Grid2x2Check,
  Hourglass,
  House,
  Info,
  LayoutGrid,
  MapPin,
  MessagesSquare,
  PenTool,
  Plus,
  Route,
  ScanSearch,
  Sofa,
  Sprout,
  type LucideIcon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { revealIndex, type RevealVariant } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type {
  ActionLink,
  FaqItem,
  ImageAsset,
  ProjectItem,
  ServiceDetailContent,
  ServiceDetailLabels,
  ServiceFeatureIcon,
} from "@/types/content"

export interface ServiceTemplateProps {
  content: ServiceDetailContent
  projects: ProjectItem[]
  labels: ServiceDetailLabels
}

const ICONS: Record<ServiceFeatureIcon, LucideIcon> = {
  location: MapPin,
  connectivity: Route,
  information: FileCheck,
  potential: Sprout,
  site: ScanSearch,
  layout: LayoutGrid,
  roads: Route,
  clarity: Grid2x2Check,
  access: Footprints,
  home: House,
  architecture: DraftingCompass,
  living: Sofa,
  city: Building,
  planning: Compass,
  design: PenTool,
  communication: MessagesSquare,
  care: ClipboardCheck,
  interest: BellRing,
  verified: BadgeCheck,
  guidance: MessagesSquare,
  notice: Info,
}

export function ServiceIcon({ name, className }: { name?: ServiceFeatureIcon; className?: string }) {
  const Icon = name ? ICONS[name] : Hourglass
  return <Icon aria-hidden className={cn("size-5", className)} strokeWidth={1.6} />
}

/** Circular sand icon well, matching the homepage "Why Vijayanth" treatment. */
export function ServiceIconWell({ name, className }: { name?: ServiceFeatureIcon; className?: string }) {
  return (
    <span className={cn("inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-electric", className)}>
      <ServiceIcon name={name} className="interaction-icon-color" />
    </span>
  )
}

const BADGE_POSITION = {
  "top-left": "top-4 left-4",
  "top-right": "top-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "bottom-right": "bottom-4 right-4",
} as const

/** Visible-by-default image with the shared scale settle and an illustrative/conceptual label. */
export function ServiceFigure({
  image,
  visualNote,
  sizes,
  priority,
  className,
  imageClassName,
  badgePosition = "top-left",
  order = 0,
  tone = "light",
}: {
  image: ImageAsset
  visualNote?: string
  sizes: string
  priority?: boolean
  className?: string
  imageClassName?: string
  badgePosition?: keyof typeof BADGE_POSITION
  order?: number
  /** Use "dark" when the figure sits inside a `.dark` forest section. */
  tone?: "light" | "dark"
}) {
  return (
    <div data-image-reveal="" style={revealIndex(order)} className={cn("relative overflow-hidden bg-secondary", className)}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        priority={priority}
        loading={priority ? undefined : "lazy"}
        sizes={sizes}
        className={cn("object-cover object-center", imageClassName)}
      />
      {visualNote ? <VisualNoteBadge tone={tone} className={BADGE_POSITION[badgePosition]}>{visualNote}</VisualNoteBadge> : null}
    </div>
  )
}

export function VisualNoteBadge({
  children,
  className,
  tone = "light",
}: {
  children: ReactNode
  className?: string
  tone?: "light" | "dark"
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "absolute backdrop-blur-xs",
        tone === "dark"
          ? "border-foreground/25 bg-background/70 text-foreground/90"
          : "border-primary-foreground/25 bg-foreground/70 text-primary-foreground/90",
        className
      )}
    >
      {children}
    </Badge>
  )
}

/** Section heading with the approved serif hierarchy and optional italic accent line. */
export function ServiceHeading({
  id,
  eyebrow,
  heading,
  accent,
  lead,
  size = "h2",
  breakAccent = false,
  reveal = "left",
  order = 0,
  className,
  eyebrowSlot,
}: {
  id: string
  eyebrow?: string
  heading: string
  accent?: string
  lead?: string
  size?: "h1" | "h2"
  breakAccent?: boolean
  reveal?: RevealVariant
  order?: number
  className?: string
  eyebrowSlot?: ReactNode
}) {
  return (
    <div data-reveal={reveal} style={revealIndex(order)} className={cn("flex flex-col gap-3.5", className)}>
      {eyebrow || eyebrowSlot ? (
        <div className="flex flex-wrap items-center gap-3">
          {eyebrowSlot}
          {eyebrow ? <p className="type-label text-electric">{eyebrow}</p> : null}
        </div>
      ) : null}
      <h2 id={id} className={cn(size === "h1" ? "type-h1" : "type-h2", "text-balance text-primary")}>
        {heading}
        {accent ? (
          <>
            {breakAccent ? <br /> : " "}
            <em className="font-normal italic">{accent}</em>
          </>
        ) : null}
      </h2>
      {lead ? <p className="type-lead text-pretty text-muted-foreground">{lead}</p> : null}
    </div>
  )
}

export function StatusBadge({ status }: { status?: string }) {
  if (!status) return null
  return <Badge variant="electric">{status}</Badge>
}

/** Primary service action paired with the shared Enquire Now (/contact) action. */
export function ServiceActions({
  primary,
  enquire,
  tone = "light",
  className,
}: {
  primary: ActionLink
  enquire: ActionLink
  tone?: "light" | "dark"
  className?: string
}) {
  const dark = tone === "dark"
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      <Link href={primary.href} className={buttonVariants({ variant: dark ? "inverse" : "default", size: "lg" })}>
        {primary.label}
        <ArrowRight aria-hidden data-icon="inline-end" />
      </Link>
      <Link href={enquire.href} className={buttonVariants({ variant: dark ? "inverse-outline" : "outline", size: "lg" })}>
        {enquire.label}
      </Link>
    </div>
  )
}

/** Accordion FAQ with a native height transition where supported (instant elsewhere). */
export function ServiceFaq({
  items,
  labels,
  tone = "secondary",
}: {
  items: FaqItem[]
  labels: ServiceDetailLabels
  tone?: "secondary" | "background"
}) {
  if (!items.length) return null
  return (
    <section
      aria-labelledby="service-faq-heading"
      className={cn("py-section", tone === "secondary" ? "bg-secondary" : "bg-background")}
    >
      <div className="page-container grid gap-10 lg:grid-cols-12 lg:gap-gutter">
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="lg:sticky lg:top-32">
            <ServiceHeading id="service-faq-heading" eyebrow={labels.faqEyebrow} heading={labels.faqHeading} />
            <p data-reveal="subtle" style={revealIndex(1)} className="mt-4 max-w-sm type-body text-pretty text-muted-foreground">
              {labels.faqLead}
            </p>
            <div data-reveal="subtle" style={revealIndex(2)}>
              <Link href={labels.enquireAction.href} className={buttonVariants({ variant: "outline", className: "mt-7" })}>
                {labels.enquireAction.label}
                <ArrowRight aria-hidden data-icon="inline-end" />
              </Link>
            </div>
          </div>
        </div>
        <div className="border-t border-border-strong [interpolate-size:allow-keywords] lg:col-span-7 lg:col-start-6 xl:col-start-6">
          {items.map((item, index) => (
            <details
              key={item.id}
              data-reveal="subtle"
              style={revealIndex(index)}
              className="group/faq border-b border-border-strong [&::details-content]:h-0 [&::details-content]:overflow-clip [&::details-content]:transition-[height,content-visibility] [&::details-content]:duration-(--duration-slow) [&::details-content]:ease-(--ease-reveal) [&::details-content]:[transition-behavior:allow-discrete] open:[&::details-content]:h-auto"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 marker:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                <span className="type-h4 text-primary">{item.question}</span>
                <span
                  aria-hidden
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-outline-forest text-primary transition-[rotate,background-color,color] duration-(--duration-interaction) ease-(--ease-reveal) group-hover/faq:bg-primary group-hover/faq:text-primary-foreground group-open/faq:rotate-45 group-open/faq:bg-primary group-open/faq:text-primary-foreground"
                >
                  <Plus className="size-4" />
                </span>
              </summary>
              <p className="max-w-2xl pr-14 pb-7 type-body text-pretty text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
