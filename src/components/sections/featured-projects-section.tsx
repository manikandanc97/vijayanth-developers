import Link from "next/link"
import { ArrowRight, MapPin } from "lucide-react"
import { ProjectsDeck } from "@/components/sections/projects-deck"
import { buttonVariants } from "@/components/ui/button"
import { PlaceholderTag } from "@/components/ui/placeholder-tag"
import type { ProjectItem, ProjectsSection } from "@/types/content"
import { revealIndex } from "@/lib/motion"

export function FeaturedProjectsSection({
  content,
  projects,
  placeholderLabel,
}: {
  content: ProjectsSection
  projects: ProjectItem[]
  placeholderLabel: string
}) {
  if (projects.length === 0) return null

  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-24 overflow-x-clip bg-secondary py-section"
    >
      <div className="page-container grid grid-cols-1 items-center gap-10 lg:grid-cols-[45fr_55fr] lg:gap-12 xl:gap-16">
        {/* Left column: eyebrow, balanced 2-line heading, description, locations, CTA */}
        <div className="flex flex-col items-start gap-5">
          <PlaceholderTag show={Boolean(content.placeholder)}>
            {placeholderLabel}
          </PlaceholderTag>
          <p data-reveal="left" className="type-label text-primary">{content.eyebrow}</p>
          <h2
            id={`${content.anchorId}-heading`}
            data-reveal="left"
            style={revealIndex(1)}
            className="type-h1 max-w-[17ch] text-foreground"
          >
            {content.heading}
          </h2>
          {content.lead ? (
            <p
              data-reveal="left"
              style={revealIndex(2)}
              className="type-lead max-w-[38ch] text-muted-foreground"
            >
              {content.lead}
            </p>
          ) : null}

          {content.locations.length > 0 ? (
            <ul
              data-reveal="left"
              style={revealIndex(3)}
              className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm font-medium text-foreground"
            >
              {content.locations.map((location) => (
                <li key={location} className="inline-flex items-center gap-1.5">
                  <MapPin aria-hidden className="size-4 shrink-0 text-primary" />
                  <span>{location}</span>
                </li>
              ))}
            </ul>
          ) : null}

          <div data-reveal="left" style={revealIndex(4)} className="pt-2">
            <Link
              href={content.action.href}
              className={buttonVariants({
                variant: "default",
                size: "default",
                className: "px-6",
              })}
            >
              {content.action.label}
              <ArrowRight aria-hidden data-icon="inline-end" />
            </Link>
          </div>
        </div>

        {/* Right column: ~520px foreground stacked-card deck */}
        <div data-reveal="project-deck" style={revealIndex(2)} className="min-w-0">
        <ProjectsDeck
          projects={projects}
          ariaLabel={content.ariaLabel}
          previousLabel={content.previousLabel}
          nextLabel={content.nextLabel}
          defaultActionLabel={content.defaultActionLabel}
          placeholderLabel={placeholderLabel}
        />
        </div>
      </div>
    </section>
  )
}
