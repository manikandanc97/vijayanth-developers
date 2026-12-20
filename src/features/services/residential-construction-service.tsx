import { revealIndex } from "@/lib/motion"
import {
  ServiceActions,
  ServiceFaq,
  ServiceFigure,
  ServiceHeading,
  ServiceIcon,
  StatusBadge,
  type ServiceTemplateProps,
} from "@/features/services/service-parts"

export function ResidentialConstructionService({ content, labels }: ServiceTemplateProps) {
  const [vision] = content.visuals ?? []

  return (
    <>
      {/* Intro — forest concept board with a prominent Upcoming status */}
      <section aria-labelledby="service-intro-heading" className="dark bg-card py-section text-foreground">
        <div className="page-container grid items-center gap-12 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-5">
            <ServiceHeading
              id="service-intro-heading"
              eyebrow={content.eyebrow}
              eyebrowSlot={<StatusBadge status={content.status} />}
              heading={content.heading}
              accent={content.headingAccent}
              size="h1"
              breakAccent
            />
            <p data-reveal="left" style={revealIndex(1)} className="mt-5 type-lead text-pretty text-muted-foreground">{content.introduction}</p>
            <div data-reveal="left" style={revealIndex(2)}>
              <ServiceActions primary={content.primaryAction} enquire={labels.enquireAction} tone="dark" className="mt-7" />
            </div>
          </div>
          <ServiceFigure
            image={content.image}
            visualNote={content.visualNote}
            tone="dark"
            priority
            badgePosition="bottom-right"
            sizes="(min-width: 1280px) 720px, (min-width: 1024px) 56vw, 100vw"
            className="aspect-4/3 rounded-hero lg:col-span-7 lg:aspect-5/4"
          />
        </div>
      </section>

      {/* Future vision — wide conceptual image with an overlapping feature panel */}
      <section aria-labelledby="service-vision-heading" className="bg-background py-section">
        <div className="page-container">
          <div className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-gutter">
            <ServiceHeading id="service-vision-heading" eyebrow={content.featuresEyebrow} heading={content.featuresHeading} className="lg:col-span-6" />
            <p data-reveal="right" style={revealIndex(1)} className="type-lead text-pretty text-muted-foreground lg:col-span-5 lg:col-start-8">{content.featuresLead}</p>
          </div>
          {vision ? (
            <ServiceFigure
              image={vision.image}
              visualNote={vision.visualNote}
              sizes="(min-width: 1280px) 1280px, 100vw"
              className="mt-10 aspect-4/3 rounded-hero sm:aspect-16/9 lg:mt-14 lg:aspect-21/9"
            />
          ) : null}
          <ul className="relative z-10 grid overflow-hidden rounded-card border border-border bg-surface-raised md:grid-cols-3 md:divide-x md:divide-border max-md:divide-y max-md:divide-border mt-6 lg:mx-10 lg:-mt-24">
            {content.features.map((feature, index) => (
              <li key={feature.id} data-reveal="subtle" style={revealIndex(index)} className="interaction-icon-trigger p-6 lg:p-8">
                <ServiceIcon name={feature.icon} className="interaction-icon-color text-electric" />
                <h3 className="mt-5 type-h4 text-balance text-primary">{feature.title}</h3>
                <p className="mt-2 type-body text-pretty text-muted-foreground">{feature.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Proposed approach — a vertical, drawn sequence */}
      <section aria-labelledby="service-approach-heading" className="bg-secondary py-section">
        <div className="page-container grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <ServiceHeading id="service-approach-heading" eyebrow={content.approachEyebrow} heading={content.approachHeading} lead={content.approachLead} />
            </div>
          </div>
          <div className="relative lg:col-span-6 lg:col-start-7">
            <div aria-hidden data-reveal="line-y" className="absolute top-2 bottom-2 left-[1.4375rem] w-px bg-border-strong" />
            <ol className="relative flex flex-col gap-10 lg:gap-12">
              {content.approach.map((step, index) => (
                <li key={step.id} data-reveal="right" style={revealIndex(index + 1)} className="grid grid-cols-[auto_1fr] gap-6">
                  <span className="relative inline-flex size-12 items-center justify-center rounded-full border border-border-strong bg-secondary type-meta text-electric">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="pt-2">
                    <h3 className="type-h4 text-balance text-primary">{step.title}</h3>
                    <p className="mt-2 max-w-md type-body text-pretty text-muted-foreground">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Register interest — centered editorial invitation */}
      {content.interestHeading ? (
        <section aria-labelledby="service-interest-heading" className="bg-background py-section">
          <div className="page-container">
            <div
              data-reveal="subtle"
              className="mx-auto max-w-3xl border-y border-border-strong/50 py-12 text-center sm:py-14 lg:py-16"
            >
              <div className="inline-flex flex-wrap items-center justify-center gap-3">
                <StatusBadge status={content.status} />
                <span aria-hidden className="text-border-strong">·</span>
                <p className="type-label text-electric">{labels.interestEyebrow}</p>
              </div>
              <h2
                id="service-interest-heading"
                className="mx-auto mt-6 max-w-2xl type-h1 text-balance text-primary"
              >
                {content.interestHeading}
              </h2>
              <p className="mx-auto mt-5 max-w-xl type-lead text-pretty text-muted-foreground">
                {content.interestLead}
              </p>
              <ServiceActions
                primary={content.primaryAction}
                enquire={labels.enquireAction}
                className="mt-8 justify-center"
              />
            </div>
          </div>
        </section>
      ) : null}

      <ServiceFaq items={content.faqs} labels={labels} tone="secondary" />
    </>
  )
}
