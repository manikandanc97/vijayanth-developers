import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { JsonLd } from "@/components/shared/json-ld";
import { PageBanner } from "@/components/shared/page-banner";
import { PageIntro } from "@/components/shared/page-intro";
import { GalleryExplorer } from "@/features/gallery/gallery-explorer";
import { getContactCta, getGalleryPageContent, getSiteSettings } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

const PATH = "/gallery";

export async function generateMetadata(): Promise<Metadata> {
  const [content, settings] = await Promise.all([getGalleryPageContent(), getSiteSettings()]);
  return buildPageMetadata({ seo: content.seo, path: PATH, siteName: settings.brandName });
}

export default async function GalleryPage() {
  const [settings, content] = await Promise.all([getSiteSettings(), getGalleryPageContent()]);
  const contact = await getContactCta(content.contactCta);

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(settings.siteUrl, content.banner.breadcrumbs, PATH)} />
      <PageShell settings={settings} contact={contact}>
        <PageBanner content={content.banner} />
        <section className="py-section">
          <div className="page-container-wide">
            <div className="page-container max-w-none px-0">
              <PageIntro className="max-w-3xl" eyebrow={content.eyebrow} heading={content.heading} lead={content.lead} />
            </div>
            <div className="mt-10">
              <GalleryExplorer content={content} />
            </div>
          </div>
        </section>
      </PageShell>
    </>
  );
}
