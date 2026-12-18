import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ExpertiseCoverflowCarousel } from "@/components/sections/expertise-coverflow-carousel";
import { buttonVariants } from "@/components/ui/button";
import { PlaceholderTag } from "@/components/ui/placeholder-tag";
import { revealIndex } from "@/lib/motion";
import type {
  ServiceItem,
  ServicesSection as ServicesContent,
} from "@/types/content";

function renderAccentHeading(heading: string, accent?: string) {
  if (!accent) return heading;

  const accentIndex = heading.lastIndexOf(accent);
  if (accentIndex === -1) return heading;

  const prefix = heading.slice(0, accentIndex);
  const suffix = heading.slice(accentIndex + accent.length);

  return (
    <>
      {prefix}
      <em className="font-normal italic text-primary">{accent}</em>
      {suffix}
    </>
  );
}

export function ServicesSection({
  content,
  services,
  placeholderLabel,
}: {
  content: ServicesContent;
  services: ServiceItem[];
  placeholderLabel: string;
}) {
  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-20 overflow-x-clip bg-background py-section text-foreground"
    >
      <div className="page-container">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[30fr_70fr] lg:gap-12">
          {/* Left Column (30% Desktop): Eyebrow, Heading, Description & Forest Green CTA */}
          <div className="flex flex-col items-start gap-4 text-left md:items-center md:text-center lg:items-start lg:text-left">
            <PlaceholderTag show={Boolean(content.placeholder)}>
              {placeholderLabel}
            </PlaceholderTag>

            <p data-reveal="left" className="type-label tracking-widest text-muted-foreground">
              {content.eyebrow}
            </p>

            <h2
              id={`${content.anchorId}-heading`}
              data-reveal="left"
              style={revealIndex(1)}
              className="type-h1 text-foreground"
            >
              {renderAccentHeading(content.heading, content.headingAccent)}
            </h2>

            {content.lead ? (
              <p
                data-reveal="left"
                style={revealIndex(2)}
                className="type-lead max-w-md text-muted-foreground"
              >
                {content.lead}
              </p>
            ) : null}

            <div data-reveal="left" style={revealIndex(3)} className="pt-1">
              <Link
                href={content.action.href}
                className={buttonVariants({
                  variant: "default",
                  className: "px-6 font-semibold",
                })}
              >
                {content.action.label}
                <ArrowRight aria-hidden="true" data-icon="inline-end" />
              </Link>
            </div>
          </div>

          {/* Right Column (70% Desktop): 3D Coverflow Service Carousel */}
          <div data-reveal="coverflow" style={revealIndex(2)} className="min-w-0">
            <ExpertiseCoverflowCarousel services={services} />
          </div>
        </div>
      </div>
    </section>
  );
}
