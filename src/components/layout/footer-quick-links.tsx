"use client"

import { usePathname } from "next/navigation"
import { FooterQuickLinksList } from "@/components/layout/footer-quick-links-list"
import type { FooterLinkItem } from "@/types/content"

export function FooterQuickLinks({ links }: { links: FooterLinkItem[] }) {
  const pathname = usePathname()

  return <FooterQuickLinksList links={links} pathname={pathname} />
}
