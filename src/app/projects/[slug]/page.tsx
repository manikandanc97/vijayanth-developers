import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { RevealObserver } from "@/components/motion/reveal-observer";
import { ContactSection } from "@/components/shared/contact-section";
import { JsonLd } from "@/components/shared/json-ld";
import { PageBanner } from "@/components/shared/page-banner";
import {
  ExploreOtherProjects,
  ProjectFaqSection,
  ProjectHighlightsSection,
  ProjectLocationSection,
  ProjectOverviewSection,
  ProjectShowcase,
  ProjectSnapshotBar,
} from "@/features/projects/project-detail-sections";
import { ProjectGalleryGrid } from "@/features/projects/project-gallery-grid";
import {
  getContactCta,
  getProjectBySlug,
  getProjects,
  getProjectsPageContent,
  getSiteSettings,
} from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import type { PageBannerContent, ProjectItem, ProjectLabels } from "@/types/content";

type ProjectPageProps = { params: Promise<{ slug: string }> };

function buildWhatsAppHref(phone: string, projectTitle: string): string | undefined {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return undefined;
  const text = encodeURIComponent(`Hi, I would like to enquire about ${projectTitle}.`);
  return `https://wa.me/${digits}?text=${text}`;
}

export async function generateStaticParams() {
  return (await getProjects()).map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [project, settings] = await Promise.all([getProjectBySlug(slug), getSiteSettings()]);
  if (!project) return {};
  const seo = project.seo ?? {
    title: `${project.title} | ${settings.brandName}`,
    description:
      project.summary ??
      project.overview?.paragraphs[0] ??
      `Project information for ${project.title}.`,
  };
  return buildPageMetadata({
    seo,
    path: `/projects/${slug}`,
    siteName: settings.brandName,
    image: project.image,
  });
}

function buildBanner(
  project: ProjectItem,
  labels: ProjectLabels,
  projectsLabel: string
): PageBannerContent {
  return {
    ariaLabel: `${project.title} page header`,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: projectsLabel, href: "/projects" },
      { label: project.title },
    ],
    heading: project.title,
    lead: project.location ?? labels.locationPending,
  };
}

function ProjectDetailFallback() {
  return (
    <div aria-busy="true" aria-label="Loading project details" className="motion-safe:animate-pulse">
      <div className="h-56 bg-secondary sm:h-64" />
      <section className="py-section">
        <div className="page-container grid items-center gap-10 lg:grid-cols-[0.44fr_0.56fr] lg:gap-16">
          <div className="space-y-5">
            <div className="h-6 w-24 rounded-badge bg-muted" />
            <div className="h-4 w-40 rounded-badge bg-muted" />
            <div className="h-24 rounded-card bg-muted" />
            <div className="flex gap-3 pt-2">
              <div className="h-11 w-36 rounded-card bg-muted" />
              <div className="h-11 w-40 rounded-card bg-muted" />
            </div>
          </div>
          <div className="aspect-[4/3] rounded-hero bg-muted" />
        </div>
      </section>
      <div className="h-24 bg-primary" />
    </div>
  );
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const settings = await getSiteSettings();

  return (
    <PageShell settings={settings} withRevealObserver={false}>
      <Suspense fallback={<ProjectDetailFallback />}>
        <ProjectDetail params={params} settings={settings} />
      </Suspense>
    </PageShell>
  );
}

/* Streams inside Suspense; owns its CTA and RevealObserver so copy and reveals match this project. */
async function ProjectDetail({
  params,
  settings,
}: ProjectPageProps & { settings: Awaited<ReturnType<typeof getSiteSettings>> }) {
  const { slug } = await params;
  const [page, project, allProjects] = await Promise.all([
    getProjectsPageContent(),
    getProjectBySlug(slug),
    getProjects(),
  ]);
  if (!project) notFound();

  const labels = page.labels;
  const projectsCrumb = page.banner.breadcrumbs.at(-1)?.label ?? page.banner.heading;
  const banner = buildBanner(project, labels, projectsCrumb);

  const whatsappHref = settings.contactVerified
    ? buildWhatsAppHref(settings.phone, project.title)
    : undefined;

  const contact = await getContactCta({
    eyebrow: "PROJECT ENQUIRY",
    heading: `Interested in ${project.title}?`,
    lead: `Request verified details or arrange a site visit for ${project.title} with our team.`,
    primaryAction: whatsappHref
      ? { label: labels.whatsappEnquire, href: whatsappHref }
      : { label: labels.enquire, href: `/contact?project=${project.slug}` },
  });

  const otherProjects = allProjects
    .filter((item) => item.slug !== project.slug)
    .slice(0, 3);

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(settings.siteUrl, banner.breadcrumbs, `/projects/${slug}`)} />
      <PageBanner content={banner} />
      <ProjectShowcase project={project} labels={labels} />
      <ProjectSnapshotBar project={project} labels={labels} />

      {project.overview ? (
        <ProjectOverviewSection overview={project.overview} labels={labels} />
      ) : null}

      {project.highlights?.length ? (
        <ProjectHighlightsSection highlights={project.highlights} labels={labels} />
      ) : null}

      {project.gallery?.length ? (
        <ProjectGalleryGrid
          items={project.gallery}
          heading={labels.galleryHeading}
          labels={labels}
        />
      ) : null}

      {project.locationDetails ? (
        <ProjectLocationSection
          locationDetails={project.locationDetails}
          projectTitle={project.title}
          labels={labels}
        />
      ) : null}

      {project.faqs?.length ? (
        <ProjectFaqSection
          faqs={project.faqs}
          projectSlug={project.slug}
          projectTitle={project.title}
          labels={labels}
        />
      ) : null}

      <ContactSection content={contact} settings={settings} />
      <ExploreOtherProjects projects={otherProjects} labels={labels} />
      <RevealObserver />
    </>
  );
}
