import Image from "next/image"
import { SectionHeading } from "@/components/sections/section-heading"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { PlaceholderTag } from "@/components/ui/placeholder-tag"
import { cn } from "@/lib/utils"
import type { ProjectItem, ProjectsSection } from "@/types/content"

/*
 * Featured projects in an asymmetric two-up: the first spans 7 columns,
 * the second 5 columns set lower, like sheets pinned at different heights.
 */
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
      className="scroll-mt-20 py-section"
    >
      <div className="page-container-wide">
        <SectionHeading
          id={`${content.anchorId}-heading`}
          heading={content.heading}
          lead={content.lead}
          placeholder={content.placeholder}
          placeholderLabel={placeholderLabel}
          className="max-w-3xl"
        />
        <ul className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-12 lg:gap-gutter">
          {projects.map((project, index) => (
            <li
              key={project.id}
              className={cn(
                index % 2 === 0 ? "lg:col-span-7" : "lg:col-span-5 lg:mt-40"
              )}
            >
              <ProjectCard project={project} content={content} placeholderLabel={placeholderLabel} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ProjectCard({
  project,
  content,
  placeholderLabel,
}: {
  project: ProjectItem
  content: ProjectsSection
  placeholderLabel: string
}) {
  const facts = [
    { label: content.locationLabel, value: project.location },
    { label: content.statusLabel, value: content.statusLabels[project.status] },
    { label: content.areaLabel, value: project.areaSqFt },
    { label: content.completionLabel, value: project.completionYear },
  ]

  return (
    <Card padding="none" className="h-full gap-0 overflow-hidden">
      <div className="border-b border-border bg-muted">
        <Image
          src={project.image.src}
          alt={project.image.alt}
          width={project.image.width}
          height={project.image.height}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="block aspect-[4/3] h-auto w-full object-cover"
        />
      </div>
      <CardContent className="flex flex-col gap-6 p-6 md:p-8">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <span className="type-meta text-muted-foreground">
              {content.categoryLabels[project.category]}
            </span>
            <PlaceholderTag show={project.placeholder}>{placeholderLabel}</PlaceholderTag>
          </div>
          <h3 className="type-h3">{project.title}</h3>
          <p className="text-muted-foreground">{project.summary}</p>
        </CardHeader>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-5">
          {facts.map((fact) =>
            fact.value ? (
              <div key={fact.label} className="flex flex-col gap-1">
                <dt className="type-meta text-muted-foreground">{fact.label}</dt>
                <dd className="type-small font-medium">{fact.value}</dd>
              </div>
            ) : null
          )}
        </dl>
      </CardContent>
    </Card>
  )
}
