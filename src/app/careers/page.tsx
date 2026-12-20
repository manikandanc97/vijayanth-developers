import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { JsonLd } from "@/components/shared/json-ld";
import { PageBanner } from "@/components/shared/page-banner";
import { PageIntro } from "@/components/shared/page-intro";
import { buttonVariants } from "@/components/ui/button";
import { getCareersPageContent, getContactCta, getPublishedJobs, getSiteSettings } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

const PATH = "/careers";

export async function generateMetadata(): Promise<Metadata> {
  const [content, settings] = await Promise.all([getCareersPageContent(), getSiteSettings()]);
  return buildPageMetadata({ seo: content.seo, path: PATH, siteName: settings.brandName });
}

export default async function CareersPage() {
  const [settings, content, jobs] = await Promise.all([
    getSiteSettings(),
    getCareersPageContent(),
    getPublishedJobs(),
  ]);
  const contact = await getContactCta(content.contactCta);

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(settings.siteUrl, content.banner.breadcrumbs, PATH)} />
      <PageShell settings={settings} contact={contact}>
        <PageBanner content={content.banner} />

        <section className="py-section">
          <div className="page-container grid gap-10 lg:grid-cols-[0.42fr_0.58fr] lg:gap-16">
            <PageIntro eyebrow={content.eyebrow} heading={content.heading} lead={content.lead} />
            <div className="grid gap-4 sm:grid-cols-3">
              {content.values.map((value, index) => (
                <article key={value.id} data-reveal="right" className="rounded-card border border-border bg-surface-raised p-6">
                  <span className="type-meta text-electric">{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="mt-6 type-h4 font-sans text-primary">{value.title}</h3>
                  <p className="mt-2 type-small text-muted-foreground">{value.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-secondary py-section">
          <div className="page-container">
            <p className="type-label text-electric">{content.jobsEyebrow}</p>
            <h2 className="mt-3 type-h2 text-primary">{content.jobsHeading}</h2>
            {jobs.length ? (
              <div className="mt-8 grid gap-5">
                {jobs.map((job) => (
                  <article key={job.id} className="rounded-card border border-border bg-surface-raised p-6">
                    <h3 className="type-h3 text-primary">{job.title}</h3>
                    <p className="mt-2 type-meta text-muted-foreground">
                      {job.department} · {job.location} · {job.employmentType}
                    </p>
                    <p className="mt-4">{job.description}</p>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={BriefcaseBusiness}
                iconClassName="size-8"
                align="start"
                heading={content.emptyHeading}
                lead={content.emptyLead}
                className="mt-8 bg-background p-8 sm:p-12"
              />
            )}
          </div>
        </section>

        <section className="py-section-sm">
          <div className="page-container flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="type-h2 text-primary">{content.enquiryHeading}</h2>
              <p className="mt-3 text-muted-foreground">{content.enquiryLead}</p>
            </div>
            <Link href={content.enquiryAction.href} className={buttonVariants({ variant: "default", size: "lg" })}>
              {content.enquiryAction.label}
              <ArrowRight aria-hidden data-icon="inline-end" />
            </Link>
          </div>
        </section>
      </PageShell>
    </>
  );
}
