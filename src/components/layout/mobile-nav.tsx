"use client"

import Link from "next/link"
import { ArrowUpRight, ChevronDown, Clock, Mail, Menu, Phone, X } from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import { SocialIcon } from "@/components/layout/social-icon"
import { cn } from "@/lib/utils"
import type { ActionLink, NavItem, SocialLink } from "@/types/content"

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
  businessHours,
  socialLinks,
}: {
  items: NavItem[]
  action: ActionLink
  phone: string
  email: string
  businessHours: string
  socialLinks: SocialLink[]
}) {
  const [open, setOpen] = useState(false)
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null)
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
        variant="ghost"
        size="icon"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </Button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto border-b border-border bg-surface-sunken shadow-md"
      >
        <nav aria-label="Mobile" className="page-container py-5">
          <ul className="flex flex-col">
            {items.map((item) => {
              const hasChildren = Boolean(item.children && item.children.length > 0)
              const isExpanded = expandedGroup === item.label

              if (hasChildren && item.children) {
                return (
                  <li key={item.label} className="border-b border-border">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedGroup((prev) => (prev === item.label ? null : item.label))
                      }
                      className="flex min-h-12 w-full cursor-pointer items-center justify-between type-h4 text-foreground transition-colors duration-(--duration-fast) hover:text-link-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        aria-hidden
                        className={cn(
                          "size-4 text-muted-foreground transition-transform duration-(--duration-fast)",
                          isExpanded && "rotate-180 text-foreground"
                        )}
                      />
                    </button>
                    {isExpanded ? (
                      <ul className="mb-3 flex flex-col gap-1 border-l-2 border-electric pl-4">
                        {item.children.map((child) => (
                          <li key={child.label}>
                            <Link
                              href={child.href}
                              onClick={() => setOpen(false)}
                              className="flex min-h-10 items-center type-small font-medium text-foreground/85 transition-colors duration-(--duration-fast) hover:text-link-hover"
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                )
              }

              return (
                <li key={item.label} className="border-b border-border">
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center type-h4 text-foreground transition-colors duration-(--duration-fast) hover:text-link-hover"
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>

          <Link
            href={action.href}
            onClick={() => setOpen(false)}
            className={buttonVariants({ variant: "electric", className: "mt-5 w-full" })}
          >
            {action.label}
            <ArrowUpRight aria-hidden data-icon="inline-end" />
          </Link>

          <div className="mt-5 flex flex-col gap-2.5 border-t border-border pt-4 text-sm text-muted-foreground">
            <a
              href={phoneHref}
              className="inline-flex w-fit items-center gap-2 text-foreground transition-colors duration-(--duration-fast) hover:text-link-hover"
            >
              <Phone aria-hidden className="size-3.5 text-primary" />
              <span>{phone}</span>
            </a>
            <a
              href={`mailto:${email}`}
              className="inline-flex w-fit items-center gap-2 break-all text-foreground transition-colors duration-(--duration-fast) hover:text-link-hover"
            >
              <Mail aria-hidden className="size-3.5 text-primary" />
              <span>{email}</span>
            </a>
            <div className="inline-flex items-center gap-2">
              <Clock aria-hidden className="size-3.5 shrink-0 text-primary" />
              <span>{businessHours}</span>
            </div>
            {socialLinks.length > 0 ? (
              <div className="mt-1 flex items-center gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.platform}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors duration-(--duration-fast) hover:border-border-strong hover:text-link-hover"
                  >
                    <SocialIcon platform={social.platform} className="size-4" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </nav>
      </div>
    </div>
  )
}
