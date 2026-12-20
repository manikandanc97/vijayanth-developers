import * as React from "react"
import { cn } from "@/lib/utils"

/*
 * Toggle control used by every listing filter (projects, gallery, blogs).
 * Uses the theme's full pill button radius (`rounded-button`) for consistency with Button.
 * Group controls in an element with role="group" and an aria-label; `pressed` drives aria-pressed.
 */
function FilterPill({
  pressed,
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "type" | "aria-pressed"> & { pressed: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        "min-h-10 cursor-pointer rounded-button border px-4 type-small font-medium whitespace-nowrap transition-colors duration-(--duration-fast) ease-(--ease-standard) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        pressed
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border-strong bg-surface-raised text-foreground hover:border-primary hover:text-primary",
        className
      )}
      {...props}
    />
  )
}

export { FilterPill }
