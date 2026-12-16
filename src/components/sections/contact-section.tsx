import { Mail, Phone } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { TextLink } from "@/components/ui/text-link"
import type { ContactSection as ContactContent, SiteSettings } from "@/types/content"

/* Closing call to action. Holds the page's single `electric` action. */
export function ContactSection({
  content,
  settings,
}: {
  content: ContactContent
  settings: SiteSettings
}) {
  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`

  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-20 py-section"
    >
      <div className="page-container-wide">
        <div className="grid gap-12 border-t-2 border-primary pt-12 lg:grid-cols-12 lg:gap-gutter md:pt-16">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <h2 id={`${content.anchorId}-heading`} className="type-h1">
              {content.heading}
            </h2>
            {content.lead ? (
              <p className="type-lead text-muted-foreground">{content.lead}</p>
            ) : null}
            <div className="mt-2 flex flex-wrap gap-3">
              <a
                href={content.primaryAction.href}
                className={buttonVariants({ variant: "electric", size: "lg" })}
              >
                <Mail aria-hidden data-icon="inline-start" />
                {content.primaryAction.label}
              </a>
              <a
                href={content.secondaryAction.href}
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                <Phone aria-hidden data-icon="inline-start" />
                {content.secondaryAction.label}
              </a>
            </div>
          </div>

          <address className="flex flex-col gap-6 not-italic lg:col-span-4 lg:col-start-9 lg:pt-3">
            <div className="flex flex-col gap-1">
              <span className="type-meta text-muted-foreground">{content.addressLabel}</span>
              <span>{settings.address}</span>
            </div>
            <TextLink href={`mailto:${settings.email}`} className="w-fit break-all">
              {settings.email}
            </TextLink>
            <TextLink href={phoneHref} className="w-fit">
              {settings.phone}
            </TextLink>
          </address>
        </div>
      </div>
    </section>
  )
}
