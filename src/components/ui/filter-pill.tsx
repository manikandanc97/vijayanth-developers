import * as React from "react"
import { cn } from "@/lib/utils"

/*
 * Toggle pill used by every listing filter (projects, gallery, blogs).
 * Group pills in an element with role="group" and an aria-label; `pressed` drives aria-pressed.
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
        "min-h-10 rounded-full border px-4 type-small font-medium transition-colors",
        pressed
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border-strong text-foreground hover:border-primary hover:text-primary",
        className
      )}
      {...props}
    />
  )
}

export { FilterPill }
