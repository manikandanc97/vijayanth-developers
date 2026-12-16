"use client"

import Link from "next/link"
import { Mail, Menu, Phone, Send, X } from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { ActionLink, NavItem } from "@/types/content"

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
}: {
  items: NavItem[]
  action: ActionLink
  phone: string
  email: string
  contactVerified?: boolean
  regionLabel?: string
  transparent?: boolean
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const phoneHref = `tel:${phone.replace(/[^\d+]/g, "")}`

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    const desktop = window.matchMedia("(min-width: 64rem)")
    const onResize = () => desktop.matches && setOpen(false)

    document.addEventListener("keydown", onKeyDown)
    desktop.addEventListener("change", onResize)
    return () => {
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
          "rounded-lg transition-colors duration-(--duration-fast)",
          transparent && !open
            ? "border-secondary/60 bg-foreground/55 text-primary-foreground backdrop-blur-xs hover:border-secondary hover:bg-foreground/75 hover:text-primary-foreground"
            : "border-primary bg-background text-primary hover:border-primary-hover hover:bg-accent hover:text-primary-hover"
        )}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </Button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-5.5rem)] overflow-y-auto border-t border-b border-border bg-background shadow-md"
      >
        <nav aria-label="Mobile Navigation" className="page-container flex flex-col gap-4 py-6">
          <ul className="flex flex-col divide-y divide-border">
            {items.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center justify-between type-nav text-foreground transition-colors duration-(--duration-fast) hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href={action.href}
            onClick={() => setOpen(false)}
            className={buttonVariants({
              variant: "default",
              size: "default",
              className: "w-full sm:hidden",
            })}
          >
            {action.label}
            <Send aria-hidden data-icon="inline-end" />
          </Link>

          <div className="flex flex-col gap-2.5 border-t border-border pt-4 type-small text-muted-foreground">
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
              <span className="pt-1 type-label text-muted-foreground">{regionLabel}</span>
            ) : null}
          </div>
        </nav>
      </div>
    </div>
  )
}
