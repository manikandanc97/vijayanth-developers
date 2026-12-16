import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Clock, Mail, Phone } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { DesktopNav } from "@/components/layout/desktop-nav"
import { MobileNav } from "@/components/layout/mobile-nav"
import { SocialIcon } from "@/components/layout/social-icon"
import type { SiteSettings } from "@/types/content"

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      {/* Top utility bar — Forest Green */}
      <div className="border-b border-primary-foreground/15 bg-primary text-primary-foreground">
        <div className="page-container-wide flex min-h-9 items-center justify-between gap-4 py-1.5 text-xs">
          <div className="flex min-w-0 items-center gap-3">
            <a
              href={phoneHref}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap tabular-nums text-primary-foreground/95 transition-colors duration-(--duration-fast) hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
            >
              <Phone aria-hidden className="size-3.5 shrink-0" />
              <span>{settings.phone}</span>
            </a>

            <span aria-hidden className="hidden h-3.5 w-px bg-primary-foreground/25 sm:inline-block" />

            <a
              href={`mailto:${settings.email}`}
              className="hidden min-w-0 items-center gap-1.5 truncate text-primary-foreground/90 transition-colors duration-(--duration-fast) hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground sm:inline-flex"
            >
              <Mail aria-hidden className="size-3.5 shrink-0" />
              <span className="truncate">{settings.email}</span>
            </a>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden items-center gap-1.5 whitespace-nowrap tabular-nums text-primary-foreground/90 md:inline-flex">
              <Clock aria-hidden className="size-3.5 shrink-0" />
              <span>{settings.businessHours}</span>
            </div>

            {settings.socialLinks.length > 0 ? (
              <>
                <span aria-hidden className="hidden h-3.5 w-px bg-primary-foreground/25 md:inline-block" />
                <ul className="flex items-center gap-1" aria-label="Social media">
                  {settings.socialLinks.map((social) => (
                    <li key={social.platform}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        className="inline-flex size-6 items-center justify-center rounded-sm text-primary-foreground/85 transition-colors duration-(--duration-fast) hover:bg-primary-hover hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
                      >
                        <SocialIcon platform={social.platform} className="size-3.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* Main sticky navigation — Sand Beige */}
      <header className="sticky top-0 z-40 border-b border-border bg-surface-sunken transition-shadow duration-(--duration-base) ease-(--ease-standard)">
        <div className="relative">
          <div className="page-container-wide flex h-16 items-center justify-between gap-4 sm:h-17">
            <Link
              href="/"
              aria-label={settings.brandName}
              className="inline-flex shrink-0 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Image
                src={settings.logo.src}
                alt={settings.logo.alt}
                width={settings.logo.width}
                height={settings.logo.height}
                priority
                className="size-12 object-contain sm:size-13"
              />
            </Link>

            <DesktopNav items={settings.navigation} />

            <div className="flex shrink-0 items-center gap-2">
              <Link
                href={settings.headerAction.href}
                className={buttonVariants({
                  variant: "electric",
                  size: "default",
                  className: "hidden sm:inline-flex",
                })}
              >
                {settings.headerAction.label}
                <ArrowUpRight aria-hidden data-icon="inline-end" />
              </Link>
              <MobileNav
                items={settings.navigation}
                action={settings.headerAction}
                phone={settings.phone}
                email={settings.email}
                businessHours={settings.businessHours}
                socialLinks={settings.socialLinks}
              />
            </div>
          </div>
        </div>
      </header>
    </>
  )
}
