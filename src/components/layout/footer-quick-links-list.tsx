import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { FooterLinkItem } from "@/types/content"

function isActiveFooterLink(pathname: string | undefined, href: string) {
  if (!pathname) return false
  if (href === "/") return pathname === href

  return pathname === href || pathname.startsWith(`${href}/`)
}

export function FooterQuickLinksList({
  links,
  pathname,
}: {
  links: FooterLinkItem[]
  pathname?: string
}) {
  return (
    <ul className="mt-4 flex flex-col gap-1">
      {links.map((item) => {
        const isActive = isActiveFooterLink(pathname, item.href)

        return (
          <li key={`${item.label}-${item.href}`}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group/footer-link inline-flex min-h-9 w-fit items-center gap-1.5 rounded-sm type-footer transition-[color,font-weight] duration-(--duration-link) ease-(--ease-standard) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary motion-reduce:transition-none",
                isActive
                  ? "font-medium text-primary-foreground"
                  : "text-primary-foreground/90 hover:text-secondary focus-visible:text-secondary"
              )}
            >
              <span className="transition-transform duration-(--duration-link) ease-(--ease-standard) group-hover/footer-link:translate-x-1 group-focus-visible/footer-link:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none">
                {item.label}
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className={cn(
                  "size-3.5 shrink-0 transition-[opacity,transform] duration-(--duration-link) ease-(--ease-standard) group-hover/footer-link:translate-x-0 group-hover/footer-link:translate-y-0 group-hover/footer-link:opacity-100 group-focus-visible/footer-link:translate-x-0 group-focus-visible/footer-link:translate-y-0 group-focus-visible/footer-link:opacity-100 motion-reduce:transform-none motion-reduce:transition-none",
                  isActive
                    ? "translate-x-0 translate-y-0 opacity-100"
                    : "-translate-x-0.5 translate-y-0.5 opacity-0"
                )}
              />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
