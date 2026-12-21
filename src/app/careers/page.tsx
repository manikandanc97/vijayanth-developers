import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { JsonLd } from "@/components/shared/json-ld";
import { PageBanner } from "@/components/shared/page-banner";
import { SectionHeading } from "@/components/shared/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCareersPageContent, getPublishedJobs, getSiteSettings } from "@/lib/data/content";
import { revealIndex } from "@/lib/motion";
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

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(settings.siteUrl, content.banner.breadcrumbs, PATH)} />
      <PageShell settings={settings}>
        <PageBanner content={content.banner} />

        <section className="py-section">
          <div className="page-container">
            <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-12">
              <SectionHeading
                id="careers-culture-heading"
                eyebrow={content.eyebrow}
                heading={content.heading}
                placeholderLabel={content.eyebrow}
                eyebrowClassName="text-electric"
                revealVariant="left"
                className="gap-3 lg:col-span-7"
              />
              <div className="lg:col-span-5" data-reveal="right" style={revealIndex(1)}>
                <p className="type-lead text-foreground/75 lg:max-w-md lg:justify-self-end">{content.lead}</p>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {content.values.map((value, index) => (
                <Card
                  key={value.id}
                  data-reveal="subtle"
                  style={revealIndex(index)}
                  className="gap-0 border-primary/10 bg-background p-8"
                >
                  <span className="type-meta text-electric">{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="mt-6 type-h4 text-foreground">{value.title}</h3>
                  <p className="mt-3 type-body text-foreground/75">{value.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-secondary/45 py-section">
          <div className="page-container">
            <SectionHeading
              id="careers-jobs-heading"
              eyebrow={content.jobsEyebrow}
              heading={content.jobsHeading}
              placeholderLabel={content.jobsEyebrow}
              eyebrowClassName="text-electric"
              revealVariant="left"
              className="gap-3"
            />

            {jobs.length ? (
              <div className="mt-10 grid gap-5">
                {jobs.map((job, index) => (
                  <Card
                    key={job.id}
                    data-reveal="subtle"
                    style={revealIndex(index)}
                    className="gap-0 border-primary/10 bg-background p-8"
                  >
                    <h3 className="type-h3 text-foreground">{job.title}</h3>
                    <p className="mt-2 type-meta text-foreground/65">
                      {job.department} · {job.location} · {job.employmentType}
                    </p>
                    <p className="mt-4 type-body text-foreground/80">{job.description}</p>
                  </Card>
                ))}
              </div>
            ) : (
              <Card
                data-reveal="subtle"
                style={revealIndex(1)}
                className="mt-10 flex-col justify-between gap-8 border-primary/10 bg-background p-8 md:p-12 lg:flex-row lg:items-center lg:gap-12"
              >
                <EmptyState
                  heading={content.emptyHeading}
                  lead={content.emptyLead}
                  icon={Briefcase}
                  align="start"
                  className="max-w-xl border-0 p-0"
                  iconClassName="size-12 rounded-xl bg-secondary/70 p-3 text-primary"
                />

                <div className="flex flex-col items-start gap-3 lg:shrink-0 lg:items-end">
                  <Link
                    href={content.enquiryAction.href}
                    className={buttonVariants({
                      variant: "default",
                      size: "lg",
                    })}
                  >
                    {content.enquiryAction.label}
                    <ArrowRight aria-hidden data-icon="inline-end" />
                  </Link>
                  <p className="text-xs leading-relaxed text-foreground/60">
                    General submissions do not represent an active vacancy.
                  </p>
                </div>
              </Card>
            )}
          </div>
        </section>
      </PageShell>
    </>
  );
}
