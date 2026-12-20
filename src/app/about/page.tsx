import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { JsonLd } from "@/components/shared/json-ld";
import { PageBanner } from "@/components/shared/page-banner";
import { AboutCommitmentsSection } from "@/features/about/about-commitments-section";
import { AboutJourneySection } from "@/features/about/about-journey-section";
import { AboutStorySection } from "@/features/about/about-story-section";
import { AboutVisionMissionSection } from "@/features/about/about-vision-mission-section";
import { getAboutPageContent, getContactCta, getSiteSettings } from "@/lib/data/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

const PATH = "/about";

export async function generateMetadata(): Promise<Metadata> {
  const [about, settings] = await Promise.all([getAboutPageContent(), getSiteSettings()]);
  return buildPageMetadata({ seo: about.seo, path: PATH, siteName: settings.brandName });
}

export default async function AboutPage() {
  const [settings, about] = await Promise.all([getSiteSettings(), getAboutPageContent()]);
  const contact = await getContactCta(about.contactCta);
  const label = settings.placeholderLabel;

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(settings.siteUrl, about.banner.breadcrumbs, PATH)} />
      <PageShell settings={settings} contact={contact}>
        <PageBanner content={about.banner} leadClassName="text-pretty" animate />
        <AboutStorySection content={about.story} placeholderLabel={label} />
        <AboutJourneySection content={about.journey} placeholderLabel={label} />
        <AboutVisionMissionSection content={about.visionMission} placeholderLabel={label} />
        <AboutCommitmentsSection content={about.commitments} placeholderLabel={label} />
      </PageShell>
    </>
  );
}
