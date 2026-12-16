import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@/lib/utils"

/*
 * Shared field styles for Input and Textarea.
 * 48px height, 12px radius, 3:1 border contrast, Electric Purple focus, red border on aria-invalid.
 */
const fieldClassName =
  "w-full min-w-0 rounded-input border border-input bg-surface-raised px-3.5 text-base text-foreground transition-[border-color,box-shadow] duration-(--duration-fast) ease-(--ease-standard) placeholder:text-muted-foreground hover:border-foreground/60 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:focus-visible:outline-destructive"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        fieldClassName,
        "h-12 py-2.5 file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Input, fieldClassName }
