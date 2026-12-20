import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { PageBanner } from "@/components/shared/page-banner";
import { PageIntro } from "@/components/shared/page-intro";
import { ProjectExplorer } from "@/features/projects/project-explorer";
import { getContactCta, getProjects, getProjectsPageContent, getSiteSettings } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [content, settings] = await Promise.all([getProjectsPageContent(), getSiteSettings()]);
  return buildPageMetadata({ seo: content.seo, path: "/projects", siteName: settings.brandName });
}

export default async function ProjectsPage() {
  const [settings, content, projects] = await Promise.all([
    getSiteSettings(),
    getProjectsPageContent(),
    getProjects(),
  ]);
  const contact = await getContactCta(content.contactCta);

  return (
    <PageShell settings={settings} contact={contact}>
      <PageBanner content={content.banner} />
      <section className="py-section">
        <div className="page-container">
          <PageIntro className="max-w-3xl" eyebrow={content.eyebrow} heading={content.heading} lead={content.lead} />
          <div className="mt-10">
            <ProjectExplorer projects={projects} labels={content.labels} emptyHeading={content.emptyHeading} emptyLead={content.emptyLead} />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
