import * as React from "react"
import { cn } from "@/lib/utils"

/*
 * Marks stand-in copy or artwork that must be replaced before launch.
 * The dashed outline borrows the drafting convention for "not final".
 * Renders nothing when `show` is false, so sections can pass the content flag straight through.
 */
function PlaceholderTag({
  show = true,
  className,
  children,
  ...props
}: React.ComponentProps<"span"> & { show?: boolean }) {
  if (!show) return null

  return (
    <span
      data-slot="placeholder-tag"
      className={cn(
        "inline-flex w-fit items-center rounded-badge border border-dashed border-border-strong px-3 py-0.5 type-meta text-muted-foreground",
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}

export { PlaceholderTag }
