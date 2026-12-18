"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Phone, Send } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { DesktopNav } from "@/components/layout/desktop-nav"
import { MobileNav } from "@/components/layout/mobile-nav"
import { cn } from "@/lib/utils"
import type { SiteSettings } from "@/types/content"

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const [isScrolled, setIsScrolled] = useState(false)
  const isContactVerified = Boolean(settings.contactVerified)
  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`

  useEffect(() => {
    // One read per frame; React skips the render when the boolean is unchanged.
    let frame = 0
    const update = () => {
      frame = 0
      setIsScrolled(window.scrollY > 40)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  const isTransparent = !isScrolled

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-button focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      {/* Fixed Navigation — Transparent over Hero, Light Ivory on Scroll */}
      <header
        id="site-header"
        className={cn(
          "fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-[400ms] ease-(--ease-reveal) motion-reduce:transition-none",
          isTransparent
            ? "focus-on-dark border-white/20 bg-transparent"
            : "border-border bg-background/95 shadow-xs backdrop-blur-md"
        )}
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

            <DesktopNav items={settings.navigation} transparent={isTransparent} />

            <div className="justify-self-end flex shrink-0 items-center gap-3">
              {isContactVerified ? (
                <a
                  href={phoneHref}
                  aria-label={settings.headerCallLabel}
                  className={buttonVariants({
                    variant: "outline",
                    size: "default",
                    className: cn(
                      "px-4 lg:px-5",
                      isTransparent &&
                        "border-white/75 text-white hover:border-white hover:bg-white/10 hover:text-white"
                    ),
                  })}
                >
                  <Phone aria-hidden data-icon="inline-start" />
                  <span className="hidden lg:inline">
                    {settings.headerCallLabel}
                  </span>
                </a>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  disabled
                  aria-label={settings.headerCallLabel}
                  title="Available once the phone number is verified"
                  className={cn(
                    "px-4 disabled:opacity-100 lg:px-5",
                    isTransparent &&
                      "border-white/75 text-white"
                  )}
                >
                  <Phone aria-hidden data-icon="inline-start" />
                  <span className="hidden lg:inline">
                    {settings.headerCallLabel}
                  </span>
                </Button>
              )}

              <Link
                href={settings.headerAction.href}
                className={buttonVariants({
                  variant: "default",
                  size: "default",
                  className:
                    "hidden border-primary-hover px-6 sm:inline-flex",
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
                transparent={isTransparent}
                brandName={settings.brandName}
                logo={settings.logo}
              />
            </div>
          </div>
        </div>
      </header>
    </>
  )
}
