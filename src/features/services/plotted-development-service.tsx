import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, MapPin } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { revealIndex } from "@/lib/motion"
import {
  ServiceActions,
  ServiceFaq,
  ServiceFigure,
  ServiceHeading,
  ServiceIcon,
  ServiceIconWell,
  VisualNoteBadge,
  type ServiceTemplateProps,
} from "@/features/services/service-parts"

export function PlottedDevelopmentService({ content, projects, labels }: ServiceTemplateProps) {
  const [infrastructure, survey] = content.visuals ?? []

  return (
    <>
      {/* Intro — layout image with an inset planning detail; copy on the right */}
      <section aria-labelledby="service-intro-heading" className="bg-background py-section">
        <div className="page-container grid items-center gap-12 lg:grid-cols-12 lg:gap-gutter">
          <div className="relative lg:col-span-7 lg:pb-16">
            <ServiceFigure
              image={content.image}
              visualNote={content.visualNote}
              priority
              sizes="(min-width: 1280px) 720px, (min-width: 1024px) 56vw, 100vw"
              className="aspect-4/3 rounded-hero"
            />
            {survey ? (
              <ServiceFigure
                image={survey.image}
                visualNote={survey.visualNote}
                order={2}
                badgePosition="bottom-left"
                sizes="(min-width: 1024px) 300px, 40vw"
                className="absolute right-0 bottom-0 hidden aspect-4/3 w-[42%] rounded-card border-8 border-background md:block lg:-right-8"
              />
            ) : null}
          </div>
          <div className="lg:col-span-5">
            <ServiceHeading id="service-intro-heading" eyebrow={content.eyebrow} heading={content.heading} accent={content.headingAccent} size="h1" breakAccent reveal="right" />
            <p data-reveal="right" style={revealIndex(1)} className="mt-5 type-lead text-pretty text-muted-foreground">{content.introduction}</p>
            <div data-reveal="right" style={revealIndex(2)}>
              <ServiceActions primary={content.primaryAction} enquire={labels.enquireAction} className="mt-7" />
            </div>
          </div>
        </div>
      </section>

      {/* Site planning — a sequenced, drawn sequence from site to roads */}
      <section aria-labelledby="service-planning-heading" className="dark bg-card py-section text-foreground">
        <div className="page-container">
          <div className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-gutter">
            <ServiceHeading id="service-planning-heading" eyebrow={content.featuresEyebrow} heading={content.featuresHeading} className="lg:col-span-6" />
            <p data-reveal="right" style={revealIndex(1)} className="type-lead text-pretty text-muted-foreground lg:col-span-5 lg:col-start-8">{content.featuresLead}</p>
          </div>
          <div className="relative mt-12 lg:mt-16">
          <div aria-hidden data-reveal="line-x" className="absolute top-6 right-0 left-0 hidden h-px bg-border md:block" />
          <ol className="relative grid gap-10 md:grid-cols-3 md:gap-gutter">
            {content.features.map((step, index) => (
              <li key={step.id} data-reveal="" style={revealIndex(index + 1)} className="relative">
                <div className="flex items-center gap-4">
                  <span className="relative inline-flex size-12 items-center justify-center rounded-full border border-border bg-card text-electric">
                    <ServiceIcon name={step.icon} />
                  </span>
                  <span className="type-meta text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-7 type-h4 text-balance text-primary">{step.title}</h3>
                <p className="mt-3 max-w-sm type-body text-pretty text-muted-foreground">{step.description}</p>
              </li>
            ))}
          </ol>
          </div>
        </div>
      </section>

      {/* For buyers — portrait infrastructure image anchoring a hairline grid */}
      <section aria-labelledby="service-buyers-heading" className="bg-background py-section">
        <div className="page-container">
          <div className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-gutter">
            <ServiceHeading
              id="service-buyers-heading"
              eyebrow={content.approachEyebrow}
              heading={content.approachHeading}
              className="lg:col-span-6"
            />
            <p
              data-reveal="right"
              style={revealIndex(1)}
              className="type-lead text-pretty text-muted-foreground lg:col-span-5 lg:col-start-8"
            >
              {content.approachLead}
            </p>
          </div>

          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-start lg:gap-gutter">
            {infrastructure ? (
              <div className="lg:sticky lg:top-32 lg:col-span-7">
                <ServiceFigure
                  image={infrastructure.image}
                  visualNote={infrastructure.visualNote}
                  sizes="(min-width: 1280px) 720px, (min-width: 1024px) 56vw, 100vw"
                  className="aspect-4/3 rounded-hero sm:aspect-16/10 lg:aspect-5/4"
                />
              </div>
            ) : null}

            <ol className="border-t border-border-strong lg:col-span-5">
              {content.approach.map((item, index) => (
                <li
                  key={item.id}
                  data-reveal="right"
                  style={revealIndex(index)}
                  className="interaction-icon-trigger group/buyer grid grid-cols-[auto_1fr] gap-5 border-b border-border-strong py-6 sm:gap-6 lg:py-7"
                >
                  <ServiceIconWell
                    name={item.icon}
                    className="size-11 transition-colors duration-(--duration-interaction) group-hover/buyer:bg-secondary-hover"
                  />
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="type-h4 text-balance text-primary">
                        {item.title}
                      </h3>
                      <span aria-hidden="true" className="type-meta shrink-0 text-electric">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <p className="mt-2 max-w-md type-body text-pretty text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Relevant projects: image-led cards using the shared project language. */}
      {projects.length ? (
        <section aria-labelledby="service-projects-heading" className="bg-secondary py-section">
          <div className="page-container">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <ServiceHeading id="service-projects-heading" eyebrow={content.projectsEyebrow} heading={content.projectsHeading ?? ""} className="max-w-2xl" />
              <div data-reveal="subtle" style={revealIndex(1)}>
                <Link href={labels.projectsAction.href} className={buttonVariants({ variant: "outline" })}>{labels.projectsAction.label}</Link>
              </div>
            </div>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => (
                <li
                  key={project.id}
                  data-reveal="subtle"
                  style={revealIndex(index)}
                  className="h-full sm:last:col-span-2 lg:last:col-span-1"
                >
                  <Link
                    href={`/projects/${project.slug}`}
                    className="group/project interaction-image-group interaction-card-lift interaction-icon-trigger flex h-full flex-col overflow-hidden rounded-card border border-border bg-background"
                  >
                    <span className="relative block aspect-4/3 overflow-hidden bg-muted">
                      <Image
                        src={project.image.src}
                        alt={project.image.alt}
                        fill
                        loading="lazy"
                        sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                        className="interaction-image-zoom object-cover"
                      />
                      {project.visualNote ? (
                        <VisualNoteBadge className="top-4 left-4">
                          {project.visualNote}
                        </VisualNoteBadge>
                      ) : null}
                    </span>
                    <span className="flex flex-1 items-end justify-between gap-5 p-6">
                      <span className="min-w-0">
                        <span className="inline-flex items-center gap-1.5 type-meta text-muted-foreground">
                          <MapPin aria-hidden="true" className="size-3.5 text-electric" />
                          {project.location ?? labels.locationPending}
                        </span>
                        <span className="mt-2 block type-h3 text-balance text-primary">
                          {project.title}
                        </span>
                        <span className="mt-4 block type-small font-medium text-primary">
                          {labels.projectActionLabel}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-outline-forest text-primary transition-colors duration-(--duration-interaction) group-hover/project:bg-primary group-hover/project:text-primary-foreground"
                      >
                        <ArrowUpRight className="interaction-icon-northeast size-4" />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <ServiceFaq items={content.faqs} labels={labels} tone="background" />
    </>
  )
}
