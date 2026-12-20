import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, MapPin } from "lucide-react";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { FaqList } from "@/components/shared/faq-list";
import { JsonLd } from "@/components/shared/json-ld";
import { PageBanner } from "@/components/shared/page-banner";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getContactCta, getProjectBySlug, getProjects, getProjectsPageContent, getSiteSettings } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { isSafeLinkHref } from "@/lib/validation/urls";
import type { PageBannerContent, ProjectItem, ProjectLabels } from "@/types/content";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProjects()).map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [project, settings] = await Promise.all([getProjectBySlug(slug), getSiteSettings()]);
  if (!project) return {};
  const seo = project.seo ?? {
    title: `${project.title} | ${settings.brandName}`,
    description: project.overview ?? `Project information for ${project.title}.`,
  };
  return buildPageMetadata({ seo, path: `/projects/${slug}`, siteName: settings.brandName, image: project.image });
}

function buildBanner(project: ProjectItem, labels: ProjectLabels, projectsLabel: string): PageBannerContent {
  return {
    ariaLabel: `${project.title} page header`,
    breadcrumbs: [{ label: "Home", href: "/" }, { label: projectsLabel, href: "/projects" }, { label: project.title }],
    heading: project.title,
    lead: project.location ?? labels.locationPending,
  };
}

function FeatureList({ heading, items }: { heading: string; items: string[] }) {
  return (
    <div>
      <h2 className="type-h2 text-primary">{heading}</h2>
      <ul className="mt-5 grid gap-3">
        {items.map((item) => (
          <li key={item} className="border-b border-border pb-3">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const [settings, page, project] = await Promise.all([
    getSiteSettings(),
    getProjectsPageContent(),
    getProjectBySlug(slug),
  ]);
  if (!project) notFound();

  const labels = page.labels;
  const contact = await getContactCta({
    eyebrow: "PROJECT ENQUIRY",
    heading: `Interested in ${project.title}?`,
    lead: `Request verified details or arrange a site visit for ${project.title} with our team.`,
    primaryAction: { label: labels.enquire, href: `/contact?project=${project.slug}` },
  });
  const projectsCrumb = page.banner.breadcrumbs.at(-1)?.label ?? page.banner.heading;
  const banner = buildBanner(project, labels, projectsCrumb);
  const specifications = [
    project.totalLandArea ? [labels.totalLandArea, project.totalLandArea] : null,
    project.totalPlots ? [labels.totalPlots, project.totalPlots] : null,
    project.plotDimensions?.length ? [labels.plotDimensions, project.plotDimensions.join(", ")] : null,
  ].filter((spec): spec is [string, string] => spec !== null);
  const brochureUrl = isSafeLinkHref(project.brochureUrl) ? project.brochureUrl : undefined;

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(settings.siteUrl, banner.breadcrumbs, `/projects/${slug}`)} />
      <PageShell settings={settings} contact={contact}>
        <PageBanner content={banner} />
        <section className="py-section">
          <div className="page-container grid items-center gap-10 lg:grid-cols-[0.4fr_0.6fr] lg:gap-16">
            <div data-reveal="left">
              <div className="flex flex-wrap gap-2">
                <Badge variant="status">{labels.projectBadge}</Badge>
                {project.status ? (
                  <Badge variant="electric" className="capitalize">
                    {project.status}
                  </Badge>
                ) : null}
              </div>
              <h2 className="mt-5 type-h1 text-primary">{project.title}</h2>
              <p className="mt-3 inline-flex items-center gap-2 type-meta text-muted-foreground">
                <MapPin aria-hidden className="size-4" />
                {project.location ?? labels.locationPending}
              </p>
              {project.overview ? <p className="mt-5 type-lead text-muted-foreground">{project.overview}</p> : null}
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={`/contact?project=${project.slug}`} className={buttonVariants({ variant: "default", size: "lg" })}>
                  {labels.enquire}
                  <ArrowRight aria-hidden data-icon="inline-end" />
                </Link>
                <Link href={`/contact?project=${project.slug}&visit=true`} className={buttonVariants({ variant: "outline", size: "lg" })}>
                  {labels.requestSiteVisit}
                </Link>
              </div>
            </div>
            <div data-image-reveal="" className="relative aspect-5/4 overflow-hidden rounded-hero">
              <Image src={project.image.src} alt={project.image.alt} fill sizes="(min-width: 1024px) 58vw, 100vw" className="object-cover" priority />
              {project.visualNote ? (
                <Badge variant="outline" className="absolute right-4 bottom-4 border-primary-foreground/25 bg-foreground/75 text-primary-foreground">
                  {project.visualNote}
                </Badge>
              ) : null}
            </div>
          </div>
        </section>

        {specifications.length ? (
          <section className="bg-primary py-section-sm text-primary-foreground">
            <div className="page-container grid gap-6 md:grid-cols-3">
              {specifications.map(([label, value]) => (
                <div key={label}>
                  <p className="type-label text-secondary">{label}</p>
                  <p className="mt-2 type-h3 text-primary-foreground">{value}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {project.amenities?.length || project.infrastructure?.length ? (
          <section className="py-section">
            <div className="page-container grid gap-8 md:grid-cols-2">
              {project.amenities?.length ? <FeatureList heading={labels.amenitiesHeading} items={project.amenities} /> : null}
              {project.infrastructure?.length ? <FeatureList heading={labels.infrastructureHeading} items={project.infrastructure} /> : null}
            </div>
          </section>
        ) : null}

        {project.layoutPlan || project.approvalInformation || project.progress ? (
          <section className="bg-secondary py-section">
            <div className="page-container grid gap-8 lg:grid-cols-2">
              {project.layoutPlan ? (
                <div className="relative aspect-4/3 overflow-hidden rounded-card">
                  <Image src={project.layoutPlan.src} alt={project.layoutPlan.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
                </div>
              ) : null}
              <div>
                {project.approvalInformation ? (
                  <>
                    <p className="type-label text-electric">{labels.approvalEyebrow}</p>
                    <p className="mt-3 text-muted-foreground">{project.approvalInformation}</p>
                  </>
                ) : null}
                {project.progress ? (
                  <>
                    <h2 className="mt-8 type-h3 text-primary">{labels.progressHeading}</h2>
                    <p className="mt-3 text-muted-foreground">{project.progress}</p>
                  </>
                ) : null}
                {brochureUrl ? (
                  <a href={brochureUrl} className={buttonVariants({ variant: "outline", className: "mt-7" })}>
                    {labels.downloadBrochure}
                    <Download aria-hidden data-icon="inline-end" />
                  </a>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        {project.gallery?.length ? (
          <section className="py-section">
            <div className="page-container">
              <h2 className="type-h2 text-primary">{labels.galleryHeading}</h2>
              <div className="mt-7 grid gap-5 md:grid-cols-2">
                {project.gallery.map((image) => (
                  <div key={image.src} className="relative aspect-4/3 overflow-hidden rounded-card">
                    <Image src={image.src} alt={image.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {project.faq?.length ? (
          <FaqList items={project.faq} eyebrow={labels.faqEyebrow} heading={`${project.title} ${labels.faqHeadingSuffix}`} />
        ) : null}
      </PageShell>
    </>
  );
}
