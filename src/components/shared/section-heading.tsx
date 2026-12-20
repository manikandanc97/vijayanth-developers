import type { ReactNode } from "react"
import { PlaceholderTag } from "@/components/ui/placeholder-tag"
import { revealIndex, type RevealVariant } from "@/lib/motion"
import { cn } from "@/lib/utils"

/* Section title block: optional eyebrow, h2, optional lead, optional placeholder marker. */
export function SectionHeading({
  id,
  eyebrow,
  heading,
  lead,
  align = "left",
  placeholder,
  placeholderLabel,
  eyebrowClassName,
  className,
  revealVariant = "",
  revealOrder = 0,
}: {
  id: string
  eyebrow?: string
  heading: ReactNode
  lead?: string
  align?: "left" | "center"
  placeholder?: boolean
  placeholderLabel: string
  eyebrowClassName?: string
  className?: string
  revealVariant?: RevealVariant
  revealOrder?: number
}) {
  return (
    <div
      data-reveal={revealVariant}
      style={revealIndex(revealOrder)}
      className={cn(
        "flex flex-col gap-3.5",
        align === "center" && "items-center text-center",
        className
      )}
    >
      <PlaceholderTag show={placeholder}>{placeholderLabel}</PlaceholderTag>
      {eyebrow ? (
        <p className={cn("type-label text-primary", eyebrowClassName)}>
          {eyebrow}
        </p>
      ) : null}
      <h2 id={id} className="type-h2">
        {heading}
      </h2>
      {lead ? <p className="type-lead text-muted-foreground">{lead}</p> : null}
    </div>
  )
}
