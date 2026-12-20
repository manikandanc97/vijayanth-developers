import { revealIndex } from "@/lib/motion"
import {
  ServiceActions,
  ServiceFaq,
  ServiceFigure,
  ServiceHeading,
  ServiceIconWell,
  StatusBadge,
  type ServiceTemplateProps,
} from "@/features/services/service-parts"

export function ApartmentSalesService({ content, labels }: ServiceTemplateProps) {
  const [lifestyle] = content.visuals ?? []

  return (
    <>
      {/* Intro — lifestyle image with an overlapping ivory enquiry panel */}
      <section aria-labelledby="service-intro-heading" className="bg-background py-section">
        <div className="page-container grid lg:grid-cols-12">
          <ServiceFigure
            image={content.image}
            visualNote={content.visualNote}
            priority
            sizes="(min-width: 1280px) 900px, (min-width: 1024px) 70vw, 100vw"
            className="aspect-4/3 rounded-hero sm:aspect-16/10 lg:col-span-9 lg:col-start-1 lg:row-start-1 lg:aspect-auto lg:min-h-[36rem]"
          />
          <div className="relative z-10 -mt-16 mx-3 rounded-card border border-border bg-surface-raised p-7 sm:mx-8 sm:p-9 lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:mx-0 lg:mt-0 lg:self-end lg:-mb-10 lg:p-11">
            <ServiceHeading
              id="service-intro-heading"
              eyebrow={content.eyebrow}
              eyebrowSlot={<StatusBadge status={content.status} />}
              heading={content.heading}
              accent={content.headingAccent}
              size="h1"
              breakAccent
              reveal="right"
            />
            <p data-reveal="right" style={revealIndex(1)} className="mt-5 type-lead text-pretty text-muted-foreground">{content.introduction}</p>
            <div data-reveal="right" style={revealIndex(2)}>
              <ServiceActions primary={content.primaryAction} enquire={labels.enquireAction} className="mt-7" />
            </div>
          </div>
        </div>
      </section>

      {/* Residential lifestyle — image beside stacked living concepts */}
      <section aria-labelledby="service-lifestyle-heading" className="bg-secondary py-section">
        <div className="page-container">
          <div className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-gutter">
            <ServiceHeading id="service-lifestyle-heading" eyebrow={content.featuresEyebrow} heading={content.featuresHeading} className="lg:col-span-6" />
            <p data-reveal="right" style={revealIndex(1)} className="type-lead text-pretty text-muted-foreground lg:col-span-5 lg:col-start-8">{content.featuresLead}</p>
          </div>
          <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-12">
            {lifestyle ? (
              <ServiceFigure
                image={lifestyle.image}
                visualNote={lifestyle.visualNote}
                sizes="(min-width: 1280px) 740px, (min-width: 1024px) 58vw, 100vw"
                className="aspect-4/3 rounded-hero lg:col-span-7 lg:aspect-auto lg:min-h-96"
              />
            ) : null}
            <ul className="flex flex-col gap-4 lg:col-span-5">
              {content.features.map((feature, index) => (
                <li
                  key={feature.id}
                  data-reveal="right"
                  style={revealIndex(index)}
                  className="interaction-card-lift interaction-icon-trigger grid flex-1 grid-cols-[auto_1fr] gap-5 rounded-card border border-border bg-surface-raised p-6 lg:p-8"
                >
                  <ServiceIconWell name={feature.icon} className="bg-secondary" />
                  <div>
                    <h3 className="type-h4 text-balance text-primary">{feature.title}</h3>
                    <p className="mt-2 type-body text-pretty text-muted-foreground">{feature.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Buyer considerations — clear guidance before any announcement */}
      <section aria-labelledby="service-buyers-heading" className="bg-background py-section">
        <div className="page-container grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <ServiceHeading id="service-buyers-heading" eyebrow={content.approachEyebrow} heading={content.approachHeading} lead={content.approachLead} className="lg:col-span-4" />
          <ul className="grid gap-x-gutter sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {content.approach.map((item, index) => (
              <li key={item.id} data-reveal="subtle" style={revealIndex(index)} className="interaction-icon-trigger flex gap-5 border-t border-border-strong py-7">
                <ServiceIconWell name={item.icon} className="size-11" />
                <div>
                  <h3 className="type-h4 text-balance text-primary">{item.title}</h3>
                  <p className="mt-2 type-body text-pretty text-muted-foreground">{item.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Register interest — forest band */}
      {content.interestHeading ? (
        <section aria-labelledby="service-interest-heading" className="dark bg-card py-section-sm text-foreground">
          <div className="page-container grid gap-8 py-4 lg:grid-cols-12 lg:items-center lg:gap-gutter">
            <div data-reveal="left" className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={content.status} />
                <p className="type-label text-electric">{labels.interestEyebrow}</p>
              </div>
              <h2 id="service-interest-heading" className="mt-4 type-h2 text-balance text-primary">{content.interestHeading}</h2>
              <p className="mt-4 type-body text-pretty text-muted-foreground">{content.interestLead}</p>
            </div>
            <div data-reveal="right" style={revealIndex(1)} className="lg:col-span-5">
              <ServiceActions primary={content.primaryAction} enquire={labels.enquireAction} tone="dark" className="lg:justify-end" />
            </div>
          </div>
        </section>
      ) : null}

      <ServiceFaq items={content.faqs} labels={labels} tone="secondary" />
    </>
  )
}
