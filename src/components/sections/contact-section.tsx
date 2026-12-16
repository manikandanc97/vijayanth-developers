import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Phone } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import type { ContactSection as ContactContent, SiteSettings } from "@/types/content"

/* Compact image-based closing CTA banner on Light Ivory ground. */
export function ContactSection({
  content,
  settings,
}: {
  content: ContactContent
  settings: SiteSettings
}) {
  const isContactVerified = Boolean(settings.contactVerified)
  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`

  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-24 bg-background py-section"
    >
      <div className="page-container">
        <div className="relative flex min-h-[240px] items-center overflow-hidden rounded-card border border-outline-forest/30 bg-foreground lg:min-h-[260px]">
          {content.image ? (
            <Image
              src={content.image.src}
              alt={content.image.alt}
              fill
              loading="lazy"
              sizes="(min-width: 1280px) 1152px, 100vw"
              className="object-cover object-center"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-primary/40"
            />
          )}

          {/* Dark forest gradient overlay for readable light-ivory typography */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-foreground/92 via-primary/75 to-primary/35"
          />

          {content.visualNote ? (
            <Badge
              variant="outline"
              className="absolute top-4 right-5 z-10 hidden border-primary-foreground/25 bg-foreground/70 text-primary-foreground/90 backdrop-blur-xs sm:inline-flex"
            >
              {content.visualNote}
            </Badge>
          ) : null}

          <div className="relative z-10 flex w-full flex-col items-start justify-between gap-6 p-7 sm:p-10 lg:flex-row lg:items-center lg:gap-10 lg:px-14 lg:py-12">
            <div className="flex max-w-2xl flex-col items-start gap-2.5">
              {content.eyebrow ? (
                <p className="type-label text-secondary">{content.eyebrow}</p>
              ) : null}

              <h2
                id={`${content.anchorId}-heading`}
                className="type-h1 text-primary-foreground text-balance"
              >
                {content.heading}
              </h2>

              {content.lead ? (
                <p className="type-lead max-w-xl text-secondary/95 text-pretty">
                  {content.lead}
                </p>
              ) : null}
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <a
                href={content.primaryAction.href}
                className={buttonVariants({ variant: "electric", size: "lg" })}
              >
                {content.primaryAction.label}
                <ArrowUpRight aria-hidden data-icon="inline-end" />
              </a>

              {isContactVerified ? (
                <a
                  href={phoneHref}
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className:
                      "border-primary-foreground/40 bg-foreground/25 text-primary-foreground hover:border-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground",
                  })}
                >
                  <Phone aria-hidden data-icon="inline-start" />
                  {content.secondaryAction.label}
                </a>
              ) : (
                <Link
                  href="/#footer"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className:
                      "border-primary-foreground/40 bg-foreground/25 text-primary-foreground hover:border-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground",
                  })}
                >
                  <Phone aria-hidden data-icon="inline-start" />
                  {content.secondaryAction.label}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
