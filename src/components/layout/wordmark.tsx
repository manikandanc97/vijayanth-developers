import Link from "next/link"
import { cn } from "@/lib/utils"

/* Text wordmark until a logo file is supplied. Brand name comes from settings. */
export function Wordmark({
  brandName,
  className,
}: {
  brandName: string
  className?: string
}) {
  return (
    <Link
      href="/"
      className={cn(
        "type-h4 font-semibold tracking-[-0.01em] whitespace-nowrap text-foreground [font-stretch:118%]",
        className
      )}
    >
      {brandName}
    </Link>
  )
}
