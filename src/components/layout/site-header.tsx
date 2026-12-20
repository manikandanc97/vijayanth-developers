"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Phone, Send } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { DesktopNav } from "@/components/layout/desktop-nav"
import { MobileNav } from "@/components/layout/mobile-nav"
import { cn } from "@/lib/utils"
import type { SiteSettings } from "@/types/content"

const NAVBAR_ACTIVATION_Y = 72
const NAVBAR_RESET_Y = 24
const NAVBAR_EXIT_MS = 200
const NAVBAR_ENTRANCE_MS = 400

type NavbarTone = "transparent" | "solid"
type NavbarMotion = "idle" | "exiting" | "entrance-ready" | "entering"

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname()
  const supportsHeroNavbar = pathname === "/"
  const defaultTone: NavbarTone = supportsHeroNavbar ? "transparent" : "solid"
  const [tone, setTone] = useState<NavbarTone>(defaultTone)
  const [desiredTone, setDesiredTone] = useState<NavbarTone>(defaultTone)
  const [motion, setMotion] = useState<NavbarMotion>("idle")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [navigationFocused, setNavigationFocused] = useState(false)
  const toneRef = useRef(tone)
  const desiredToneRef = useRef(desiredTone)
  const isContactVerified = Boolean(settings.contactVerified)
  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`
  const interactionLocked = mobileMenuOpen || navigationFocused

  useLayoutEffect(() => {
    let frame = 0

    const setDesired = (nextTone: NavbarTone) => {
      if (desiredToneRef.current === nextTone) return
      desiredToneRef.current = nextTone
      setDesiredTone(nextTone)
    }

    const readScrollPosition = () => {
      frame = 0

      if (!supportsHeroNavbar) {
        setDesired("solid")
        return
      }

      if (
        desiredToneRef.current === "transparent" &&
        window.scrollY >= NAVBAR_ACTIVATION_Y
      ) {
        setDesired("solid")
      } else if (
        desiredToneRef.current === "solid" &&
        window.scrollY <= NAVBAR_RESET_Y
      ) {
        setDesired("transparent")
      }
    }

    const initialTone: NavbarTone =
      supportsHeroNavbar && window.scrollY < NAVBAR_ACTIVATION_Y
        ? "transparent"
        : "solid"

    toneRef.current = initialTone
    desiredToneRef.current = initialTone
    // Restored scroll must select the correct visual before the browser paints.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTone(initialTone)
    setDesiredTone(initialTone)
    setMotion("idle")

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(readScrollPosition)
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("pageshow", readScrollPosition)

    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("pageshow", readScrollPosition)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [supportsHeroNavbar])

  useEffect(() => {
    let swapTimer = 0
    let entranceTimer = 0
    let firstFrame = 0
    let secondFrame = 0

    const clearMotion = () => {
      window.clearTimeout(swapTimer)
      window.clearTimeout(entranceTimer)
      cancelAnimationFrame(firstFrame)
      cancelAnimationFrame(secondFrame)
    }

    if (interactionLocked) {
      // Freeze the state machine while navigation interaction owns the header.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMotion("idle")
      return clearMotion
    }

    if (desiredTone === toneRef.current) {
      setMotion("idle")
      return clearMotion
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      toneRef.current = desiredTone
      setTone(desiredTone)
      setMotion("idle")
      return clearMotion
    }

    // A threshold crossing intentionally starts this finite transition state.
    setMotion("exiting")
    swapTimer = window.setTimeout(() => {
      toneRef.current = desiredTone
      setTone(desiredTone)
      setMotion("entrance-ready")

      firstFrame = requestAnimationFrame(() => {
        secondFrame = requestAnimationFrame(() => {
          setMotion("entering")
          entranceTimer = window.setTimeout(
            () => setMotion("idle"),
            NAVBAR_ENTRANCE_MS
          )
        })
      })
    }, NAVBAR_EXIT_MS)

    return clearMotion
  }, [desiredTone, interactionLocked])

  const isTransparent = tone === "transparent"

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-button focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <header
        id="site-header"
        onFocusCapture={() => setNavigationFocused(true)}
        onBlurCapture={(event) => {
          if (
            !(event.relatedTarget instanceof Node) ||
            !event.currentTarget.contains(event.relatedTarget)
          ) {
            setNavigationFocused(false)
          }
        }}
        className={cn(
          "fixed inset-x-0 top-0 z-40 border-b transition-[transform,opacity] ease-(--ease-reveal) motion-reduce:transform-none motion-reduce:transition-none",
          motion === "exiting" &&
            "-translate-y-full opacity-0 duration-(--duration-nav-exit)",
          motion === "entrance-ready" &&
            "-translate-y-full opacity-0 transition-none",
          motion === "entering" &&
            "translate-y-0 opacity-100 duration-(--duration-nav)",
          motion === "idle" &&
            "translate-y-0 opacity-100 duration-(--duration-nav)",
          isTransparent
            ? "focus-on-dark border-white/20 bg-transparent"
            : "border-border bg-background/95 shadow-xs backdrop-blur-md"
        )}
      >
        <div className="relative">
          <div className="page-container flex h-(--header-height) items-center justify-between gap-6 lg:grid lg:h-(--header-height-lg) lg:grid-cols-[1fr_auto_1fr]">
            <Link
              href="/"
              aria-label={`${settings.brandName} Home`}
              className="relative inline-flex size-[52px] shrink-0 items-center justify-center justify-self-start rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring lg:size-[72px]"
            >
              <Image
                src={settings.logos.gold.src}
                alt=""
                width={settings.logos.gold.width}
                height={settings.logos.gold.height}
                sizes="(min-width: 1024px) 90px, 65px"
                preload
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute size-full scale-125 object-contain",
                  isTransparent ? "visible opacity-100" : "invisible opacity-0"
                )}
              />
              <Image
                src={settings.logos.green.src}
                alt=""
                width={settings.logos.green.width}
                height={settings.logos.green.height}
                sizes="(min-width: 1024px) 72px, 52px"
                preload
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute size-full object-contain",
                  isTransparent ? "invisible opacity-0" : "visible opacity-100"
                )}
              />
            </Link>

            <DesktopNav items={settings.navigation} transparent={isTransparent} />

            <div className="flex shrink-0 items-center gap-3 justify-self-end">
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
                    isTransparent && "border-white/75 text-white"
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
                  className: "hidden border-primary-hover px-6 sm:inline-flex",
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
                logo={settings.logos.green}
                onOpenChange={setMobileMenuOpen}
              />
            </div>
          </div>
        </div>
      </header>
    </>
  )
}
