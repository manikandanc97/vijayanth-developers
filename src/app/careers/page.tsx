import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { JsonLd } from "@/components/shared/json-ld";
import { PageBanner } from "@/components/shared/page-banner";
import { buttonVariants } from "@/components/ui/button";
import { getCareersPageContent, getPublishedJobs, getSiteSettings } from "@/lib/data/content";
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
              <div className="lg:col-span-7" data-reveal="up">
                <p className="type-label text-[#6A2BE0]">{content.eyebrow}</p>
                <h2 className="mt-3 type-h2 text-[#16261C]">{content.heading}</h2>
              </div>
              <div className="lg:col-span-5" data-reveal="up">
                <p className="type-lead text-[#16261C]/75 lg:max-w-md lg:justify-self-end">{content.lead}</p>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {content.values.map((value, index) => (
                <article
                  key={value.id}
                  data-reveal="up"
                  className="rounded-2xl border border-[#1F4430]/10 bg-[#FAF6EE] p-8"
                >
                  <span className="type-meta text-[#6A2BE0]">{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="mt-6 type-h4 text-[#16261C]">{value.title}</h3>
                  <p className="mt-3 type-body text-[#16261C]/75">{value.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#EEE5D3]/45 py-section">
          <div className="page-container">
            <div data-reveal="up">
              <p className="type-label text-[#6A2BE0]">{content.jobsEyebrow}</p>
              <h2 className="mt-3 type-h2 text-[#16261C]">{content.jobsHeading}</h2>
            </div>

            {jobs.length ? (
              <div className="mt-10 grid gap-5">
                {jobs.map((job) => (
                  <article
                    key={job.id}
                    data-reveal="up"
                    className="rounded-2xl border border-[#1F4430]/10 bg-[#FAF6EE] p-8"
                  >
                    <h3 className="type-h3 text-[#16261C]">{job.title}</h3>
                    <p className="mt-2 type-meta text-[#16261C]/65">
                      {job.department} · {job.location} · {job.employmentType}
                    </p>
                    <p className="mt-4 type-body text-[#16261C]/80">{job.description}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div
                data-reveal="up"
                className="mt-10 flex flex-col justify-between gap-8 rounded-2xl border border-[#1F4430]/10 bg-[#FAF6EE] p-8 md:p-12 lg:flex-row lg:items-center lg:gap-12"
              >
                <div className="max-w-xl">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-[#EEE5D3]/70 text-[#1F4430]">
                    <Briefcase aria-hidden className="size-6" />
                  </div>
                  <h3 className="mt-6 type-h3 text-[#16261C]">{content.emptyHeading}</h3>
                  <p className="mt-3 type-body text-[#16261C]/75">{content.emptyLead}</p>
                </div>

                <div className="flex flex-col items-start gap-3 lg:shrink-0 lg:items-end">
                  <Link
                    href={content.enquiryAction.href}
                    className={buttonVariants({
                      variant: "default",
                      size: "lg",
                      className: "bg-[#1F4430] text-[#FAF6EE] hover:bg-[#1F4430]/90",
                    })}
                  >
                    {content.enquiryAction.label}
                    <ArrowRight aria-hidden data-icon="inline-end" />
                  </Link>
                  <p className="text-xs leading-relaxed text-[#16261C]/60">
                    General submissions do not represent an active vacancy.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </PageShell>
    </>
  );
}
