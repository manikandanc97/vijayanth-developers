import Link from "next/link"
import { TextLink } from "@/components/ui/text-link"
import { Wordmark } from "@/components/layout/wordmark"
import type { SiteSettings } from "@/types/content"

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const { footer } = settings
  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`

  return (
    <footer className="dark bg-surface-sunken py-section-sm text-foreground">
      <div className="page-container-wide grid gap-12 md:grid-cols-12 md:gap-gutter">
        <div className="flex flex-col gap-4 md:col-span-5">
          <Wordmark brandName={settings.brandName} />
          <p className="max-w-sm type-small text-muted-foreground">{footer.description}</p>
        </div>

        <nav aria-labelledby="footer-nav-heading" className="md:col-span-3 md:col-start-7">
          <h2 id="footer-nav-heading" className="type-small font-semibold">
            {footer.navigationHeading}
          </h2>
          <ul className="mt-4 flex flex-col gap-1">
            {[...settings.navigation, settings.headerAction].map((item) => (
              <li key={`${item.label}-${item.href}`}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-9 items-center type-small text-muted-foreground transition-colors duration-(--duration-fast) hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <h2 className="type-small font-semibold">{footer.contactHeading}</h2>
          <address className="mt-4 flex flex-col gap-2 type-small text-muted-foreground not-italic">
            <span>{settings.address}</span>
            <TextLink href={`mailto:${settings.email}`} className="w-fit break-all">
              {settings.email}
            </TextLink>
            <TextLink href={phoneHref} className="w-fit">
              {settings.phone}
            </TextLink>
          </address>
        </div>

        <p className="max-w-none border-t border-border pt-6 type-small text-muted-foreground md:col-span-12">
          {footer.copyright}
        </p>
      </div>
    </footer>
  )
}
