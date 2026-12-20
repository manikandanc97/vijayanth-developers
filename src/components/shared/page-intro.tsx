import type { ReactNode } from "react";

/**
 * Opening block of an inner page (eyebrow, display-size h2, lead) that sits below the PageBanner.
 * Section-level titles inside a page use SectionHeading instead.
 */
export function PageIntro({
  eyebrow,
  heading,
  lead,
  className,
  children,
}: {
  eyebrow: string;
  heading: string;
  lead: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={className} data-reveal="left">
      <p className="type-label text-electric">{eyebrow}</p>
      <h2 className="mt-3 type-h1 text-primary">{heading}</h2>
      <p className="mt-4 type-lead text-muted-foreground">{lead}</p>
      {children}
    </div>
  );
}
