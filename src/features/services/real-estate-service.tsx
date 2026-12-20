import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, MapPin } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { revealIndex } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { ProjectItem, ServiceDetailLabels } from "@/types/content"
import {
  ServiceActions,
  ServiceFaq,
  ServiceFigure,
  ServiceHeading,
  ServiceIconWell,
  VisualNoteBadge,
  type ServiceTemplateProps,
} from "@/features/services/service-parts"

function FeaturedProjectCard({
  project,
  labels,
  lead,
  index,
}: {
  project: ProjectItem
  labels: ServiceDetailLabels
  lead: boolean
  index: number
}) {
  return (
    <article data-reveal={lead ? "left" : "right"} style={revealIndex(index)} className={cn(lead && "lg:row-span-2")}>
      <Link
        href={`/projects/${project.slug}`}
        className={cn(
          "group/project interaction-image-group interaction-card-lift interaction-icon-trigger flex h-full overflow-hidden rounded-card border border-border bg-surface-raised",
          lead ? "flex-col" : "flex-col sm:flex-row"
        )}
      >
        <div className={cn("relative overflow-hidden", lead ? "aspect-4/3 lg:aspect-auto lg:min-h-96 lg:flex-1" : "aspect-4/3 sm:aspect-auto sm:min-h-56 sm:w-[44%] sm:shrink-0 lg:min-h-60")}>
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            loading="lazy"
            sizes={lead ? "(min-width: 1024px) 700px, 100vw" : "(min-width: 1024px) 240px, (min-width: 640px) 44vw, 100vw"}
            className="interaction-image-zoom object-cover"
          />
          {project.visualNote ? <VisualNoteBadge className="top-4 left-4">{project.visualNote}</VisualNoteBadge> : null}
        </div>
        <div className={cn("flex flex-1 items-end justify-between gap-5", lead ? "p-6 lg:flex-none lg:p-8" : "p-6")}>
          <div>
            <p className="inline-flex items-center gap-1.5 type-meta text-muted-foreground">
              <MapPin aria-hidden className="size-3.5 text-electric" />
              {project.location ?? labels.locationPending}
            </p>
            <h3 className="mt-2 type-h3 text-primary">{project.title}</h3>
            <span className="mt-3 inline-block type-small font-medium text-primary">{labels.projectActionLabel}</span>
          </div>
          <span aria-hidden className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-outline-forest text-primary transition-colors duration-(--duration-interaction) group-hover/project:bg-primary group-hover/project:text-primary-foreground">
            <ArrowUpRight className="interaction-icon-northeast size-4" />
          </span>
        </div>
      </Link>
    </article>
  )
}

export function RealEstateService({ content, projects, labels }: ServiceTemplateProps) {
  const [panorama] = content.visuals ?? []

  return (
    <>
      {/* Intro — editorial split heading over a cinematic landscape */}
      <section aria-labelledby="service-intro-heading" className="bg-background py-section">
        <div className="page-container">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-gutter">
            <ServiceHeading
              id="service-intro-heading"
              eyebrow={content.eyebrow}
              heading={content.heading}
              accent={content.headingAccent}
              size="h1"
              breakAccent
              className="lg:col-span-7"
            />
            <div data-reveal="right" style={revealIndex(1)} className="lg:col-span-5 lg:pb-2">
              <p className="type-lead text-pretty text-muted-foreground">{content.introduction}</p>
              {content.locations?.length ? (
                <ul aria-label={content.featuresEyebrow} className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 type-meta text-primary">
                  {content.locations.map((location) => (
                    <li key={location} className="inline-flex items-center gap-1.5">
                      <MapPin aria-hidden className="size-3.5 text-electric" />
                      {location}
                    </li>
                  ))}
                </ul>
              ) : null}
              <ServiceActions primary={content.primaryAction} enquire={labels.enquireAction} className="mt-7" />
            </div>
          </div>
          <ServiceFigure
            image={content.image}
            visualNote={content.visualNote}
            priority
            badgePosition="bottom-right"
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="mt-10 aspect-4/3 rounded-hero sm:aspect-16/9 lg:mt-14 lg:aspect-21/9"
          />
        </div>
      </section>

      {/* Regional presence — forest band with a location index */}
      <section aria-labelledby="service-presence-heading" className="dark bg-card py-section text-foreground">
        <div className="page-container grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-5">
            <ServiceHeading id="service-presence-heading" eyebrow={content.featuresEyebrow} heading={content.featuresHeading} lead={content.featuresLead} />
            {panorama ? (
              <ServiceFigure
                image={panorama.image}
                visualNote={panorama.visualNote}
                tone="dark"
                sizes="(min-width: 1024px) 480px, 100vw"
                className="mt-10 hidden aspect-4/3 rounded-card lg:block"
              />
            ) : null}
          </div>
          <ul className="border-t border-border lg:col-span-6 lg:col-start-7 lg:self-center">
            {content.features.map((location, index) => (
              <li
                key={location.id}
                data-reveal="right"
                style={revealIndex(index)}
                className="group/location border-b border-border transition-colors duration-(--duration-interaction) hover:bg-secondary/45"
              >
                <div className="grid grid-cols-[auto_1fr] items-start gap-5 px-1 py-7 sm:gap-7 sm:px-4 lg:py-9">
                  <span className="inline-flex size-12 items-center justify-center rounded-full border border-border text-electric transition-colors duration-(--duration-interaction) group-hover/location:border-electric">
                    <MapPin aria-hidden className="size-5" strokeWidth={1.6} />
                  </span>
                  <div>
                    <h3 className="type-h3 text-primary">{location.title}</h3>
                    <p className="mt-1 type-label text-muted-foreground">{labels.confirmedRegionNote}</p>
                    <p className="mt-3 max-w-md type-body text-pretty text-muted-foreground">{location.description}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Location selection factors — a single drawn rule threads four considerations */}
      <section aria-labelledby="service-approach-heading" className="bg-background py-section">
        <div className="page-container">
          <div className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-gutter">
            <ServiceHeading id="service-approach-heading" eyebrow={content.approachEyebrow} heading={content.approachHeading} className="lg:col-span-6" />
            <p data-reveal="right" style={revealIndex(1)} className="type-lead text-pretty text-muted-foreground lg:col-span-5 lg:col-start-8">{content.approachLead}</p>
          </div>
          <div className="relative mt-12 lg:mt-16">
            <div aria-hidden data-reveal="line-x" className="absolute inset-x-0 top-6 hidden h-px bg-border-strong lg:block" />
            <ul className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-gutter">
              {content.approach.map((item, index) => (
                <li key={item.id} data-reveal="" style={revealIndex(index + 1)} className="interaction-icon-trigger relative">
                  <ServiceIconWell name={item.icon} className="relative ring-8 ring-background" />
                  <h3 className="mt-6 type-h4 text-balance text-primary">{item.title}</h3>
                  <p className="mt-2 max-w-xs type-body text-pretty text-muted-foreground">{item.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Featured developments — one lead card balanced by two horizontal cards */}
      {projects.length ? (
        <section aria-labelledby="service-projects-heading" className="bg-secondary py-section">
          <div className="page-container">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <ServiceHeading id="service-projects-heading" eyebrow={content.projectsEyebrow} heading={content.projectsHeading ?? ""} className="max-w-2xl" />
              <div data-reveal="subtle" style={revealIndex(1)}>
                <Link href={labels.projectsAction.href} className={buttonVariants({ variant: "outline" })}>{labels.projectsAction.label}</Link>
              </div>
            </div>
            <div className="mt-10 grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:grid-rows-[auto_auto]">
              {projects.map((project, index) => (
                <FeaturedProjectCard key={project.id} project={project} labels={labels} lead={index === 0} index={index} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <ServiceFaq items={content.faqs} labels={labels} tone="background" />
    </>
  )
}
