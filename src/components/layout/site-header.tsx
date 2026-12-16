import Image from "next/image"
import Link from "next/link"
import { Mail, Phone, Send } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { DesktopNav } from "@/components/layout/desktop-nav"
import { MobileNav } from "@/components/layout/mobile-nav"
import type { SiteSettings } from "@/types/content"

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`
  const isContactVerified = Boolean(settings.contactVerified)

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-button focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      {/* Compact Top Contact Information Bar — Forest Green */}
      <div className="border-b border-outline-forest bg-primary text-primary-foreground">
        <div className="page-container flex min-h-8 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1 lg:h-8 lg:py-0">
          <div className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-1">
            {isContactVerified ? (
              <a
                href={phoneHref}
                className="inline-flex shrink-0 items-center gap-1.5 type-small leading-none whitespace-nowrap tabular-nums text-primary-foreground transition-colors duration-(--duration-fast) hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
              >
                <Phone aria-hidden className="size-3.5 shrink-0" />
                <span>{settings.phone}</span>
              </a>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1.5 type-small leading-none whitespace-nowrap tabular-nums text-primary-foreground/95">
                <Phone aria-hidden className="size-3.5 shrink-0" />
                <span>{settings.phone}</span>
              </span>
            )}

            {isContactVerified ? (
              <a
                href={`mailto:${settings.email}`}
                className="hidden min-w-0 items-center gap-1.5 truncate type-small leading-none text-primary-foreground transition-colors duration-(--duration-fast) hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground sm:inline-flex"
              >
                <Mail aria-hidden className="size-3.5 shrink-0" />
                <span className="truncate">{settings.email}</span>
              </a>
            ) : (
              <span className="hidden min-w-0 items-center gap-1.5 truncate type-small leading-none text-primary-foreground/95 sm:inline-flex">
                <Mail aria-hidden className="size-3.5 shrink-0" />
                <span className="truncate">{settings.email}</span>
              </span>
            )}
          </div>

          {settings.regionLabel ? (
            <div className="hidden shrink-0 items-center md:flex">
              <span className="type-label leading-none text-secondary">
                {settings.regionLabel}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Main Sticky Navigation — Light Ivory */}
      <header
        id="site-header"
        className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm transition-colors duration-(--duration-fast) ease-(--ease-standard)"
      >
        <div className="relative">
          <div className="page-container flex h-[72px] items-center justify-between gap-6 lg:grid lg:h-[88px] lg:grid-cols-[1fr_auto_1fr]">
            <Link
              href="/"
              aria-label={`${settings.brandName} Home`}
              className="justify-self-start inline-flex shrink-0 items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <Image
                src={settings.logo.src}
                alt={settings.logo.alt}
                width={settings.logo.width}
                height={settings.logo.height}
                sizes="(min-width: 1024px) 72px, 52px"
                priority
                className="size-[52px] object-contain lg:size-[72px]"
              />
            </Link>

            <DesktopNav items={settings.navigation} />

            <div className="justify-self-end flex shrink-0 items-center gap-3">
              <Link
                href={settings.headerAction.href}
                className={buttonVariants({
                  variant: "electric",
                  size: "default",
                  className: "hidden px-6 sm:inline-flex",
                })}
              >
                {settings.headerAction.label}
                <Send aria-hidden data-icon="inline-end" />
              </Link>
              <MobileNav
                items={settings.navigation}
                action={settings.headerAction}
                phone={settings.phone}
                email={settings.email}
                contactVerified={isContactVerified}
                regionLabel={settings.regionLabel}
              />
            </div>
          </div>
        </div>
      </header>
    </>
  )
}
