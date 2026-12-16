import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/*
 * Pill badge for status labels, categories, and conceptual visual tags.
 * Uses Stitch Soft Architectural Luxury pill geometry (999px) and tracked 12px uppercase type.
 */
const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-badge border px-3 py-1 type-label whitespace-nowrap select-none transition-colors duration-(--duration-fast) ease-(--ease-standard)",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-border bg-secondary text-secondary-foreground",
        outline: "border-outline-forest bg-transparent text-foreground",
        electric: "border-transparent bg-electric-subtle text-electric",
        status: "border-border bg-surface-raised text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "secondary",
    },
  }
)

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
