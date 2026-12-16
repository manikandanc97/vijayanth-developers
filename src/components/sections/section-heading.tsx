import { PlaceholderTag } from "@/components/ui/placeholder-tag"
import { cn } from "@/lib/utils"

/* Section title block: h2, optional lead, optional placeholder marker. */
export function SectionHeading({
  id,
  heading,
  lead,
  placeholder,
  placeholderLabel,
  className,
}: {
  id: string
  heading: string
  lead?: string
  placeholder?: boolean
  placeholderLabel: string
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <PlaceholderTag show={placeholder}>{placeholderLabel}</PlaceholderTag>
      <h2 id={id} className="type-h2">
        {heading}
      </h2>
      {lead ? <p className="type-lead text-muted-foreground">{lead}</p> : null}
    </div>
  )
}
