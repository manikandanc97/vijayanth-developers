import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/*
 * Card: a bounded container for one item (a project, a service, a contact block).
 * Flat by default; separation comes from the hairline border, not shadow.
 *   default   raised surface + hairline border
 *   sunken    Sand band, no border — for grouped info inside a section
 *   elevated  default + shadow-md — only when floating over imagery
 * Set `interactive` when the whole card is a link target (hover border only, no lift).
 */
const cardVariants = cva(
  "flex flex-col gap-5 rounded-card text-card-foreground",
  {
    variants: {
      variant: {
        default: "border border-border bg-card",
        sunken: "bg-surface-sunken",
        elevated: "border border-border bg-card shadow-md",
      },
      padding: {
        default: "p-6 md:p-8",
        compact: "p-5",
        none: "p-0",
      },
      interactive: {
        true: "relative transition-colors duration-(--duration-base) ease-(--ease-standard) hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      padding: "default",
      interactive: false,
    },
  }
)

function Card({
  className,
  variant,
  padding,
  interactive,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof cardVariants>) {
  return (
    <div
      data-slot="card"
      className={cn(cardVariants({ variant, padding, interactive }), className)}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function CardTitle({
  className,
  as: Comp = "h3",
  ...props
}: React.ComponentProps<"h3"> & { as?: "h2" | "h3" | "h4" }) {
  return (
    <Comp
      data-slot="card-title"
      className={cn("type-h4 text-card-foreground", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("type-small text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn(className)} {...props} />
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("mt-auto flex items-center gap-3", className)}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  cardVariants,
}
