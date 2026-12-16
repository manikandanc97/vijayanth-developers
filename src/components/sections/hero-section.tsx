import { HeroCarousel } from "@/components/sections/hero-carousel"
import type { HeroSection as HeroContent } from "@/types/content"

export function HeroSection({
  content,
  placeholderLabel,
}: {
  content: HeroContent
  placeholderLabel: string
}) {
  return <HeroCarousel content={content} placeholderLabel={placeholderLabel} />
}
