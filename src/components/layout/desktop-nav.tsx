"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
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
  const activeItemLabel =
    items.find((item) => (item.href.split("#")[0] || "/") === pathname)?.label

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
