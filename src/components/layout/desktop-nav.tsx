"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import type { NavItem } from "@/types/content"

export function DesktopNav({
  items,
  transparent = false,
}: {
  items: NavItem[]
  transparent?: boolean
}) {
  const pathname = usePathname()
  const [activeHashHref, setActiveHashHref] = useState<string>("/")

  useEffect(() => {
    if (pathname !== "/") return

    const syncHash = () => {
      const hash = window.location.hash
      setActiveHashHref(hash ? `/${hash}` : "/")
    }

    const frame = requestAnimationFrame(syncHash)
    window.addEventListener("hashchange", syncHash)

    const sectionIds = Array.from(
      new Set(
        items
          .map((item) => item.href)
          .filter((href) => href.startsWith("/#"))
          .map((href) => href.slice(2))
      )
    )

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

  const activeHref = pathname !== "/" ? pathname : activeHashHref
  const activeItemLabel =
    items.find((item) => item.href === activeHref)?.label ?? items[0]?.label

  return (
    <nav
      aria-label="Primary Navigation"
      className="hidden lg:flex lg:justify-self-center lg:items-center"
    >
      <ul className="flex items-center gap-7 xl:gap-8">
        {items.map((item) => {
          const active = item.label === activeItemLabel

          return (
            <li key={item.label}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  if (pathname === "/") {
                    setActiveHashHref(item.href)
                  }
                }}
                className={cn(
                  "relative inline-flex items-center rounded-sm py-2 type-nav whitespace-nowrap transition-colors duration-(--duration-fast) ease-(--ease-standard) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                  "after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-full after:transition-transform after:duration-(--duration-base) after:ease-(--ease-reveal)",
                  transparent
                    ? active
                      ? "font-semibold text-white after:scale-x-100 after:bg-white"
                      : "text-white/85 hover:text-white after:origin-left after:scale-x-0 after:bg-white/75 hover:after:scale-x-100"
                    : active
                      ? "font-semibold text-primary after:scale-x-100 after:bg-primary"
                      : "text-muted-foreground hover:text-foreground after:origin-left after:scale-x-0 after:bg-primary/40 hover:after:scale-x-100"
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
