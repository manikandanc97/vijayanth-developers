import { Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import { Clock, Mail, MapPin, Phone } from "lucide-react"
import { CopyrightYear } from "@/components/layout/copyright-year"
import { FooterQuickLinks } from "@/components/layout/footer-quick-links"
import { FooterQuickLinksList } from "@/components/layout/footer-quick-links-list"
import { SocialIcon } from "@/components/layout/social-icon"
import type { SiteSettings } from "@/types/content"
import { revealIndex } from "@/lib/motion"

const FOOTER_LINK_CLASS =
  "inline-flex min-h-9 w-fit items-center rounded-sm type-footer text-primary-foreground/90 transition-colors duration-(--duration-base) ease-(--ease-standard) hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const { footer } = settings
  const isContactVerified = Boolean(settings.contactVerified)
  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`

  return (
    <footer
      id="footer"
      className="bg-primary pt-16 pb-8 text-primary-foreground lg:pt-20 lg:pb-10"
    >
      <div className="page-container">
        <div
          data-reveal="footer"
          className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8"
        >
          {/* Column 1: Brand Logo, Introduction & Social Links */}
          <div className="flex flex-col items-start gap-5 md:col-span-2 lg:col-span-4 lg:pr-6">
            <Link
              href="/"
              aria-label={`${settings.brandName} Home`}
              className="inline-flex shrink-0 items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary"
            >
              <Image
                src={settings.logos.gold.src}
                alt={settings.logos.gold.alt}
                width={settings.logos.gold.width}
                height={settings.logos.gold.height}
                sizes="(min-width: 1024px) 72px, 64px"
                className="size-16 scale-125 object-contain lg:size-[72px]"
              />
            </Link>

            <p className="max-w-sm type-footer text-secondary/90">
              {footer.description}
            </p>

            <ul
              aria-label="Social media"
              className="flex flex-wrap items-center gap-2.5 pt-1"
            >
              {settings.socialLinks.map((item) => {
                const iconClasses =
                  "inline-flex size-10 items-center justify-center rounded-full border border-outline-forest text-secondary/90 transition-[color,background-color,border-color] duration-(--duration-base) ease-(--ease-standard)"

                if (item.verified && item.href) {
                  return (
                    <li key={item.platform}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.label}
                        className={`${iconClasses} hover:border-secondary hover:bg-primary-hover hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary`}
                      >
                        <SocialIcon platform={item.platform} className="size-4" />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  )
                }

                return (
                  <li key={item.platform}>
                    <span
                      role="img"
                      aria-label={`${item.label} (coming soon)`}
                      title={`${item.label} (coming soon)`}
                      className={iconClasses}
                    >
                      <SocialIcon platform={item.platform} className="size-4" />
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Column 2: Quick Links */}
          <nav
            aria-labelledby="footer-quick-links-heading"
            className="lg:col-span-2"
          >
            <h2
              id="footer-quick-links-heading"
              className="font-sans type-label text-secondary"
            >
              {footer.navigationHeading}
            </h2>
            <Suspense
              fallback={<FooterQuickLinksList links={footer.quickLinks} />}
            >
              <FooterQuickLinks links={footer.quickLinks} />
            </Suspense>
          </nav>

          {/* Column 3: Our Developments */}
          <nav
            aria-labelledby="footer-developments-heading"
            className="lg:col-span-3"
          >
            <h2
              id="footer-developments-heading"
              className="font-sans type-label text-secondary"
            >
              {footer.developmentsHeading}
            </h2>
            <ul className="mt-4 flex flex-col gap-1">
              {footer.developmentLinks.map((item) => (
                <li key={`${item.label}-${item.deferredHref ?? item.href}`}>
                  <Link href={item.href} className={FOOTER_LINK_CLASS}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 4: Contact Us */}
          <div className="md:col-span-2 lg:col-span-3">
            <h2 className="font-sans type-label text-secondary">
              {footer.contactHeading}
            </h2>
            <address className="mt-4 flex flex-col gap-3 type-footer text-primary-foreground/90 not-italic">
              {settings.regionLabel ? (
                <span className="inline-flex items-start gap-2.5 text-primary-foreground/90">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-secondary"
                  />
                  <span>{settings.regionLabel}</span>
                </span>
              ) : null}

              {isContactVerified ? (
                <a
                  href={phoneHref}
                  className="inline-flex min-h-9 w-fit items-center gap-2.5 tabular-nums text-primary-foreground/90 transition-colors duration-(--duration-base) ease-(--ease-standard) hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                >
                  <Phone
                    aria-hidden="true"
                    className="size-4 shrink-0 text-secondary"
                  />
                  <span>{settings.phone}</span>
                </a>
              ) : (
                <span className="inline-flex min-h-9 w-fit items-center gap-2.5 tabular-nums text-primary-foreground/90">
                  <Phone
                    aria-hidden="true"
                    className="size-4 shrink-0 text-secondary"
                  />
                  <span>{settings.phone}</span>
                </span>
              )}

              {isContactVerified ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex min-h-9 w-fit items-center gap-2.5 break-all text-primary-foreground/90 transition-colors duration-(--duration-base) ease-(--ease-standard) hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                >
                  <Mail
                    aria-hidden="true"
                    className="size-4 shrink-0 text-secondary"
                  />
                  <span>{settings.email}</span>
                </a>
              ) : (
                <span className="inline-flex min-h-9 w-fit items-center gap-2.5 break-all text-primary-foreground/90">
                  <Mail
                    aria-hidden="true"
                    className="size-4 shrink-0 text-secondary"
                  />
                  <span>{settings.email}</span>
                </span>
              )}

              {settings.businessHours ? (
                <span className="inline-flex items-start gap-2.5 text-secondary/85">
                  <Clock
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-secondary"
                  />
                  <span>{settings.businessHours}</span>
                </span>
              ) : null}
            </address>
          </div>
        </div>

        {/* Bottom Divider & Copyright Bar */}
        <div data-reveal="footer" style={revealIndex(1)} className="mt-12 flex flex-col gap-3 border-t border-outline-forest pt-6 type-footer text-secondary/85 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-none">
            &copy; <CopyrightYear /> {footer.copyrightName}. All rights reserved.
          </p>
          <p className="max-w-none">
            {footer.developerPrefix}{" "}
            <a
              href={footer.developerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary-foreground underline decoration-secondary/50 underline-offset-4 transition-[color,text-decoration-color] duration-(--duration-base) ease-(--ease-standard) hover:text-secondary hover:decoration-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            >
              {footer.developerName}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
