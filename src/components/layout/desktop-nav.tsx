"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown } from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import type { NavItem } from "@/types/content"

export function DesktopNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname()
  const [activeHashHref, setActiveHashHref] = useState<string>("/")
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const dropdownWrapperRefs = useRef<Record<string, HTMLLIElement | null>>({})
  const baseId = useId()

  useEffect(() => {
    if (pathname !== "/") return

    const syncHash = () => {
      const hash = window.location.hash
      setActiveHashHref(hash ? `/${hash}` : "/")
    }

    const frame = requestAnimationFrame(syncHash)
    window.addEventListener("hashchange", syncHash)

    const sectionIds = items
      .map((item) => item.href)
      .filter((href) => href.startsWith("/#"))
      .map((href) => href.slice(2))

    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (sections.length === 0) {
      return () => {
        cancelAnimationFrame(frame)
        window.removeEventListener("hashchange", syncHash)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 120) {
          setActiveHashHref("/")
          return
        }
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target.id) {
          setActiveHashHref(`/#${visible[0].target.id}`)
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.25, 0.5] }
    )

    sections.forEach((section) => observer.observe(section))

    const onScrollTop = () => {
      if (window.scrollY < 120 && !window.location.hash) {
        setActiveHashHref("/")
      }
    }
    window.addEventListener("scroll", onScrollTop, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("hashchange", syncHash)
      window.removeEventListener("scroll", onScrollTop)
      observer.disconnect()
    }
  }, [items, pathname])

  useEffect(() => {
    if (!openDropdown) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const label = openDropdown
        setOpenDropdown(null)
        triggerRefs.current[label]?.focus()
      }
    }

    const onPointerDown = (event: MouseEvent) => {
      const wrapper = dropdownWrapperRefs.current[openDropdown]
      if (wrapper && !wrapper.contains(event.target as Node)) {
        setOpenDropdown(null)
      }
    }

    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("mousedown", onPointerDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("mousedown", onPointerDown)
    }
  }, [openDropdown])

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const scheduleClose = () => {
    clearCloseTimer()
    closeTimerRef.current = setTimeout(() => {
      setOpenDropdown(null)
    }, 150)
  }

  const activeHref = pathname !== "/" ? pathname : activeHashHref

  const isItemActive = (item: NavItem) => {
    if (item.href === "/") {
      return activeHref === "/"
    }
    return activeHref === item.href
  }

  return (
    <nav aria-label="Main" className="hidden lg:flex lg:items-center">
      <ul className="flex items-center gap-1 xl:gap-2">
        {items.map((item) => {
          const active = isItemActive(item)
          const hasChildren = Boolean(item.children && item.children.length > 0)
          const isOpen = openDropdown === item.label
          const menuId = `${baseId}-${item.label.toLowerCase().replace(/\s+/g, "-")}`

          if (hasChildren && item.children) {
            return (
              <li
                key={item.label}
                ref={(el) => {
                  dropdownWrapperRefs.current[item.label] = el
                }}
                className="relative"
                onMouseEnter={() => {
                  clearCloseTimer()
                  setOpenDropdown(item.label)
                }}
                onMouseLeave={scheduleClose}
                onBlur={(event) => {
                  const wrapper = dropdownWrapperRefs.current[item.label]
                  if (wrapper && !wrapper.contains(event.relatedTarget as Node | null)) {
                    setOpenDropdown(null)
                  }
                }}
              >
                <button
                  ref={(el) => {
                    triggerRefs.current[item.label] = el
                  }}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={menuId}
                  onClick={() => setOpenDropdown((prev) => (prev === item.label ? null : item.label))}
                  className={cn(
                    "group relative inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-(--duration-fast) ease-(--ease-standard) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    active || isOpen
                      ? "text-foreground"
                      : "text-foreground/80 hover:text-foreground",
                    "after:absolute after:inset-x-3.5 after:bottom-1.5 after:h-0.5 after:origin-left after:transition-transform after:duration-(--duration-fast) after:ease-(--ease-standard)",
                    active
                      ? "after:scale-x-100 after:bg-electric"
                      : "after:scale-x-0 after:bg-border-strong group-hover:after:scale-x-100"
                  )}
                >
                  <span>{item.label}</span>
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      "size-3.5 text-muted-foreground transition-transform duration-(--duration-fast) ease-(--ease-standard)",
                      isOpen && "rotate-180 text-foreground"
                    )}
                  />
                </button>

                <div
                  id={menuId}
                  hidden={!isOpen}
                  className="absolute top-full left-0 z-50 pt-2"
                >
                  <div className="w-72 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg">
                    <ul className="flex flex-col gap-0.5">
                      {item.children.map((child) => (
                        <li key={child.label}>
                          <Link
                            href={child.href}
                            onClick={() => {
                              setOpenDropdown(null)
                              setActiveHashHref(child.href)
                            }}
                            className="flex flex-col gap-0.5 rounded-lg px-3 py-2.5 transition-colors duration-(--duration-fast) ease-(--ease-standard) hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                          >
                            <span className="type-small font-medium text-foreground">
                              {child.label}
                            </span>
                            {child.description ? (
                              <span className="text-xs leading-snug text-muted-foreground">
                                {child.description}
                              </span>
                            ) : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            )
          }

          return (
            <li key={item.label}>
              <Link
                href={item.href}
                aria-current={active ? (item.href === "/" ? "page" : "location") : undefined}
                onClick={() => setActiveHashHref(item.href)}
                className={cn(
                  "group relative inline-flex h-11 items-center rounded-lg px-3.5 text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-(--duration-fast) ease-(--ease-standard) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  active ? "text-foreground" : "text-foreground/80 hover:text-foreground",
                  "after:absolute after:inset-x-3.5 after:bottom-1.5 after:h-0.5 after:origin-left after:transition-transform after:duration-(--duration-fast) after:ease-(--ease-standard)",
                  active
                    ? "after:scale-x-100 after:bg-electric"
                    : "after:scale-x-0 after:bg-border-strong hover:after:scale-x-100"
                )}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
