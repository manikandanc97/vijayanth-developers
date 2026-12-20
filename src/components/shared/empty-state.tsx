import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Dashed "nothing published yet" panel used by listing pages.
 * Callers set surface and padding through `className`; the heading level follows the page outline.
 */
export function EmptyState({
  heading,
  lead,
  icon: Icon,
  headingLevel = "h3",
  align = "center",
  className,
  iconClassName,
}: {
  heading: string;
  lead: string;
  icon?: LucideIcon;
  headingLevel?: "h2" | "h3";
  align?: "center" | "start";
  className?: string;
  iconClassName?: string;
}) {
  const Heading = headingLevel;
  const centered = align === "center";

  return (
    <div className={cn("rounded-card border border-dashed border-border-strong", centered && "text-center", className)}>
      {Icon ? <Icon aria-hidden className={cn("text-electric", centered && "mx-auto", iconClassName)} /> : null}
      <Heading className={cn("type-h3 text-primary", Icon && "mt-5")}>{heading}</Heading>
      <p className={cn("mt-3 text-muted-foreground", centered && "mx-auto")}>{lead}</p>
    </div>
  );
}
