import * as React from "react"
import { cn } from "@/lib/utils"

/*
 * Form label. Always visible above its control (no placeholder-only labels).
 * Pair with `FieldHint` / `FieldError` and wire them via aria-describedby.
 */
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "inline-flex items-center gap-1 text-sm font-medium text-foreground peer-disabled:opacity-60",
        className
      )}
      {...props}
    />
  )
}

function FieldHint({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-hint"
      className={cn("type-small text-muted-foreground", className)}
      {...props}
    />
  )
}

function FieldError({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-error"
      role="alert"
      className={cn("type-small font-medium text-destructive", className)}
      {...props}
    />
  )
}

export { Label, FieldHint, FieldError }
