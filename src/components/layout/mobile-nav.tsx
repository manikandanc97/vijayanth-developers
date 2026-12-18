"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Mail, Menu, Phone, Send, X } from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { ActionLink, ImageAsset, NavItem } from "@/types/content"

/*
 * Disclosure-pattern navigation for small and medium screens.
 * Closes on Escape (returning focus to the toggle), on link activation, and when
 * the viewport grows past the `lg` breakpoint.
 */
export function MobileNav({
  items,
  action,
  phone,
  email,
  contactVerified = false,
  regionLabel,
  transparent = false,
  brandName,
  logo,
  onOpenChange,
}: {
  items: NavItem[]
  action: ActionLink
  phone: string
  email: string
  contactVerified?: boolean
  regionLabel?: string
  transparent?: boolean
  brandName: string
  logo: ImageAsset
  onOpenChange?: (open: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const panelId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const phoneHref = `tel:${phone.replace(/[^\d+]/g, "")}`
  const activeItemLabel = items.find(
    (item) => (item.href.split("#")[0] || "/") === pathname
  )?.label

  useEffect(() => {
    onOpenChange?.(open)
  }, [onOpenChange, open])

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    const previousOverscroll = document.body.style.overscrollBehavior
    document.body.style.overflow = "hidden"
    document.body.style.overscrollBehavior = "none"

    const focusFrame = requestAnimationFrame(() => toggleRef.current?.focus())

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        toggleRef.current?.focus()
        return
      }

      if (event.key === "Tab") {
        const panelFocusables = Array.from(
          panelRef.current?.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          ) ?? []
        )
        const focusables = [toggleRef.current, ...panelFocusables].filter(
          (element): element is HTMLElement => element !== null
        )
        const first = focusables[0]
        const last = focusables.at(-1)

        if (!first || !last) return
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    const desktop = window.matchMedia("(min-width: 64rem)")
    const onResize = () => desktop.matches && setOpen(false)

    document.addEventListener("keydown", onKeyDown)
    desktop.addEventListener("change", onResize)
    return () => {
      cancelAnimationFrame(focusFrame)
      document.body.style.overflow = previousOverflow
      document.body.style.overscrollBehavior = previousOverscroll
      document.removeEventListener("keydown", onKeyDown)
      desktop.removeEventListener("change", onResize)
    }
  }, [open])

  return (
    <div className="lg:hidden">
      <Button
        ref={toggleRef}
        variant="outline"
        size="icon-lg"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "rounded-lg transition-[color,background-color,border-color] duration-[400ms] ease-(--ease-reveal) motion-reduce:transition-none",
          open &&
            "fixed top-[max(1rem,env(safe-area-inset-top))] right-[var(--spacing-gutter)] z-50",
          transparent && !open
            ? "border-secondary/60 bg-foreground/55 text-primary-foreground backdrop-blur-xs hover:border-secondary hover:bg-foreground/75 hover:text-primary-foreground"
            : "border-primary bg-background text-primary hover:border-primary hover:bg-primary hover:text-primary-foreground"
        )}
      >
        <span className="relative size-5" aria-hidden="true">
          <Menu
            className={cn(
              "absolute inset-0 size-5 transition-[opacity,transform] duration-[400ms] ease-(--ease-reveal) motion-reduce:transition-none",
              open
                ? "rotate-90 scale-75 opacity-0"
                : "rotate-0 scale-100 opacity-100"
            )}
          />
          <X
            className={cn(
              "absolute inset-0 size-5 transition-[opacity,transform] duration-[400ms] ease-(--ease-reveal) motion-reduce:transition-none",
              open
                ? "rotate-0 scale-100 opacity-100"
                : "-rotate-90 scale-75 opacity-0"
            )}
          />
        </span>
      </Button>

      <div
        ref={panelRef}
        id={panelId}
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "fixed inset-0 z-40 h-dvh w-dvw overflow-hidden bg-background transition-[opacity,transform,visibility] duration-[400ms] ease-(--ease-reveal) motion-reduce:transition-none",
          open
            ? "visible translate-y-0 opacity-100"
            : "pointer-events-none invisible -translate-y-5 opacity-0"
        )}
      >
        <div className="h-full overflow-y-auto overscroll-contain">
          <div className="page-container flex min-h-full flex-col pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <div className="flex min-h-12 shrink-0 items-center justify-between pr-14">
              <Link
                href="/"
                aria-label={`${brandName} Home`}
                onClick={() => setOpen(false)}
                className="inline-flex shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  width={logo.width}
                  height={logo.height}
                  sizes="52px"
                  preload
                  className="size-[52px] object-contain"
                />
              </Link>
            </div>

            <nav
              aria-label="Mobile Navigation"
              className="flex flex-1 flex-col pt-7"
            >
              <ul className="flex flex-col border-y border-border/80">
                {items.map((item, index) => {
                  const active = item.label === activeItemLabel

                  return (
                    <li
                      key={item.label}
                      style={{
                        transitionDelay: open ? `${70 + index * 45}ms` : "0ms",
                      }}
                      className={cn(
                        "border-b border-border/70 transition-[opacity,transform] duration-[400ms] ease-(--ease-reveal) last:border-b-0 motion-reduce:transform-none motion-reduce:transition-none",
                        open
                          ? "translate-y-0 opacity-100"
                          : "-translate-y-2 opacity-0"
                      )}
                    >
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex min-h-14 items-center justify-between py-3 type-nav transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                          active
                            ? "font-semibold text-primary"
                            : "text-foreground hover:text-primary"
                        )}
                      >
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>

              <div className="mt-7 flex flex-col gap-6">
                <Link
                  href={action.href}
                  onClick={() => setOpen(false)}
                  className={buttonVariants({
                    variant: "default",
                    size: "default",
                    className: "w-full",
                  })}
                >
                  {action.label}
                  <Send aria-hidden data-icon="inline-end" />
                </Link>

                <div className="flex flex-col gap-2.5 border-t border-border pt-5 type-small text-muted-foreground">
                  {contactVerified ? (
                    <a
                      href={phoneHref}
                      className="inline-flex min-h-9 w-fit items-center gap-2 tabular-nums text-foreground transition-colors duration-(--duration-fast) hover:text-link-hover"
                    >
                      <Phone aria-hidden className="size-3.5 shrink-0 text-primary" />
                      <span>{phone}</span>
                    </a>
                  ) : (
                    <span className="inline-flex min-h-9 w-fit items-center gap-2 tabular-nums text-foreground/90">
                      <Phone aria-hidden className="size-3.5 shrink-0 text-primary" />
                      <span>{phone}</span>
                    </span>
                  )}

                  {contactVerified ? (
                    <a
                      href={`mailto:${email}`}
                      className="inline-flex min-h-9 w-fit items-center gap-2 break-all text-foreground transition-colors duration-(--duration-fast) hover:text-link-hover"
                    >
                      <Mail aria-hidden className="size-3.5 shrink-0 text-primary" />
                      <span>{email}</span>
                    </a>
                  ) : (
                    <span className="inline-flex min-h-9 w-fit items-center gap-2 break-all text-foreground/90">
                      <Mail aria-hidden className="size-3.5 shrink-0 text-primary" />
                      <span>{email}</span>
                    </span>
                  )}

                  {regionLabel ? (
                    <span className="pt-1 type-label text-muted-foreground">
                      {regionLabel}
                    </span>
                  ) : null}
                </div>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </div>
  )
}
