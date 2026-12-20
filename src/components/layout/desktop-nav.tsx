"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowUpRight, ChevronDown } from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { NavItem } from "@/types/content"

type OpenMenuState = {
  label: string
  pinned: boolean
} | null

export function DesktopNav({
  items,
  transparent = false,
}: {
  items: NavItem[]
  transparent?: boolean
}) {
  const pathname = usePathname()
  const navRef = useRef<HTMLElement>(null)
  const megaMenuId = useId()
  const [openMenu, setOpenMenu] = useState<OpenMenuState>(null)
  const [previewHref, setPreviewHref] = useState<string | null>(null)
  const normalizedPathname =
    pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname

  const isCurrentPath = (href: string) => {
    const path = href.split("#")[0] || "/"
    const normalizedPath = path.length > 1 ? path.replace(/\/+$/, "") : path
    if (normalizedPath === "/") return normalizedPathname === "/"
    return (
      normalizedPathname === normalizedPath ||
      normalizedPathname.startsWith(`${normalizedPath}/`)
    )
  }

  useEffect(() => {
    if (!openMenu) return

    const onPointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !navRef.current?.contains(event.target)
      ) {
        setOpenMenu(null)
      }
    }

    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [openMenu])

  return (
    <nav
      ref={navRef}
      aria-label="Primary Navigation"
      className="hidden lg:flex lg:h-full lg:items-center lg:justify-self-center"
    >
      <ul className="flex h-full items-center gap-7 xl:gap-8">
        {items.map((item) => {
          const current = item.href ? isCurrentPath(item.href) : false
          const activeChild = item.children?.find((child) =>
            isCurrentPath(child.href)
          )
          const active = current || Boolean(activeChild)
          const hasChildren = Boolean(item.children?.length)
          const dropdownOpen = openMenu?.label === item.label

          const itemClassName = cn(
            "relative inline-flex items-center rounded-sm py-2 type-nav whitespace-nowrap transition-colors duration-(--duration-base) ease-(--ease-standard) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none",
            "after:pointer-events-none after:absolute after:bottom-0 after:left-1/2 after:h-[1.5px] after:w-4 after:-translate-x-1/2 after:rounded-full after:transition-[transform,opacity] after:duration-(--duration-base) after:ease-(--ease-reveal) motion-reduce:after:transition-none",
            hasChildren && "cursor-pointer border-0 bg-transparent",
            transparent
              ? active
                ? "font-semibold text-white after:scale-x-100 after:bg-white after:opacity-100"
                : "text-white/80 hover:text-white after:scale-x-0 after:bg-white/50 after:opacity-0 hover:after:scale-x-100 hover:after:opacity-100"
              : active
                ? "font-semibold text-primary after:scale-x-100 after:bg-primary after:opacity-100"
                : "text-muted-foreground hover:text-primary after:scale-x-0 after:bg-primary/45 after:opacity-0 hover:after:scale-x-100 hover:after:opacity-100"
          )

          const children = item.children ?? []
          const previewIndex = Math.max(
            0,
            children.findIndex(
              (child) =>
                child.href === (previewHref ?? activeChild?.href ?? children[0]?.href)
            )
          )
          const previewChild = children[previewIndex]
          const previewNumber = String(previewIndex + 1).padStart(2, "0")

          return (
            <li
              key={item.label}
              className="relative flex h-full items-center"
              onPointerEnter={(event) => {
                if (!hasChildren || event.pointerType === "touch") return
                setOpenMenu((prev) =>
                  prev?.label === item.label
                    ? prev
                    : { label: item.label, pinned: false }
                )
              }}
              onPointerLeave={(event) => {
                if (!hasChildren || event.pointerType === "touch") return
                setOpenMenu((prev) =>
                  prev?.label === item.label && !prev.pinned ? null : prev
                )
              }}
              onBlur={(event) => {
                if (
                  !(event.relatedTarget instanceof Node) ||
                  !event.currentTarget.contains(event.relatedTarget)
                ) {
                  setOpenMenu((prev) =>
                    prev?.label === item.label ? null : prev
                  )
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape" && dropdownOpen) {
                  event.stopPropagation()
                  setOpenMenu(null)
                  event.currentTarget
                    .querySelector<HTMLButtonElement>("button")
                    ?.focus()
                }
              }}
            >
              {hasChildren ? (
                <button
                  type="button"
                  aria-expanded={dropdownOpen}
                  aria-controls={megaMenuId}
                  onClick={() => {
                    setOpenMenu((prev) => {
                      if (prev?.label !== item.label) {
                        return { label: item.label, pinned: true }
                      }
                      if (!prev.pinned) {
                        return { label: item.label, pinned: true }
                      }
                      return null
                    })
                  }}
                  className={itemClassName}
                >
                  <span>{item.label}</span>
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      "ml-1.5 size-3.5 transition-transform duration-(--duration-base) ease-(--ease-standard) motion-reduce:transition-none",
                      dropdownOpen && "rotate-180"
                    )}
                  />
                </button>
              ) : (
                <Link
                  href={item.href ?? "/"}
                  aria-current={current ? "page" : undefined}
                  className={itemClassName}
                >
                  {item.label}
                </Link>
              )}

              {hasChildren ? (
                <div
                  id={megaMenuId}
                  aria-hidden={!dropdownOpen}
                  inert={!dropdownOpen}
                  className={cn(
                    "absolute top-full left-1/2 z-50 w-[min(54rem,calc(100vw-3rem))] -translate-x-1/2 transition-[opacity,transform,visibility] duration-(--duration-base) ease-(--ease-reveal) motion-reduce:transform-none motion-reduce:transition-none",
                    dropdownOpen
                      ? "visible translate-y-0 opacity-100"
                      : "pointer-events-none invisible -translate-y-1.5 opacity-0"
                  )}
                >
                  <div className="overflow-hidden rounded-b-card border border-t-0 border-border bg-surface-raised shadow-lg">
                    <div className="grid grid-cols-12">
                      <div className="col-span-8 p-6">
                        <div className="mb-3 flex items-center justify-between border-b border-border/70 pb-3">
                          <p className="type-label text-primary">
                            {item.label}
                          </p>
                        </div>

                        <ul className="space-y-1.5">
                          {children.map((child, index) => {
                            const childActive = isCurrentPath(child.href)
                            const isUpcoming = Boolean(child.status)
                            const itemNumber = String(index + 1).padStart(2, "0")

                            return (
                              <li key={child.href}>
                                <Link
                                  href={child.href}
                                  aria-current={childActive ? "page" : undefined}
                                  onMouseEnter={() => setPreviewHref(child.href)}
                                  onFocus={() => setPreviewHref(child.href)}
                                  onClick={() => setOpenMenu(null)}
                                  className={cn(
                                    "group flex items-center gap-3.5 rounded-lg px-3.5 py-3 transition-colors duration-(--duration-base) ease-(--ease-standard) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
                                    childActive
                                      ? "bg-primary text-primary-foreground shadow-xs"
                                      : isUpcoming
                                        ? "text-foreground/80 hover:bg-secondary/50 hover:text-foreground"
                                        : "text-foreground hover:bg-secondary/65 hover:text-primary"
                                  )}
                                >
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      "shrink-0 font-heading text-base font-semibold tabular-nums transition-colors duration-(--duration-base) motion-reduce:transition-none",
                                      childActive
                                        ? "text-primary-foreground/80"
                                        : isUpcoming
                                          ? "text-muted-foreground/70"
                                          : "text-primary/70 group-hover:text-primary"
                                    )}
                                  >
                                    {itemNumber}
                                  </span>

                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <span
                                        className={cn(
                                          "text-sm font-medium leading-snug",
                                          childActive && "font-semibold text-primary-foreground"
                                        )}
                                      >
                                        {child.label}
                                      </span>
                                      {child.status ? (
                                        <Badge
                                          variant="status"
                                          className={cn(
                                            "px-2 py-0.5 text-[10px] leading-none",
                                            childActive &&
                                              "border-primary-foreground/25 bg-primary-foreground/15 text-primary-foreground"
                                          )}
                                        >
                                          {child.status}
                                        </Badge>
                                      ) : null}
                                    </div>

                                    {child.description ? (
                                      <p
                                        className={cn(
                                          "mt-0.5 truncate max-w-none type-small",
                                          childActive
                                            ? "text-primary-foreground/85"
                                            : "text-muted-foreground"
                                        )}
                                      >
                                        {child.description}
                                      </p>
                                    ) : null}
                                  </div>

                                  <ArrowUpRight
                                    aria-hidden
                                    className={cn(
                                      "size-4 shrink-0 transition-[opacity,transform] duration-(--duration-base) ease-(--ease-reveal) motion-reduce:transform-none motion-reduce:transition-none",
                                      childActive
                                        ? "text-primary-foreground opacity-100"
                                        : isUpcoming
                                          ? "text-muted-foreground opacity-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-65"
                                          : "text-primary opacity-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                                    )}
                                  />
                                </Link>
                              </li>
                            )
                          })}
                        </ul>
                      </div>

                      {previewChild ? (
                        <div className="col-span-4 flex flex-col justify-start border-l border-border/70 bg-secondary/40 p-5">
                          {previewChild.image ? (
                            <div className="relative aspect-4/3 w-full overflow-hidden rounded-image border border-border/60 bg-muted">
                              <Image
                                src={previewChild.image.src}
                                alt={previewChild.image.alt}
                                fill
                                sizes="260px"
                                className="object-cover"
                              />
                            </div>
                          ) : null}

                          <div className="mt-4 flex items-start justify-between gap-2 border-t border-border/60 pt-4">
                            <div className="min-w-0">
                              <span className="type-label text-muted-foreground">
                                {previewNumber}
                              </span>
                              <p className="mt-1 font-heading text-xl font-semibold leading-tight text-foreground">
                                {previewChild.label}
                              </p>
                            </div>
                            {previewChild.status ? (
                              <Badge variant="status" className="shrink-0">
                                {previewChild.status}
                              </Badge>
                            ) : null}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
