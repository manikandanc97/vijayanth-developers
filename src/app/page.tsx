import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { JsonLd } from "@/components/shared/json-ld";
import { FeaturedProjectsSection } from "@/features/home/featured-projects-section";
import { GallerySection } from "@/features/home/gallery-section";
import { HeroSection } from "@/features/home/hero-section";
import { IntroSection } from "@/features/home/intro-section";
import { ProcessSection } from "@/features/home/process-section";
import { ReviewsSection } from "@/features/home/reviews-section";
import { ServicesSection } from "@/features/home/services-section";
import { StatsSection } from "@/features/home/stats-section";
import { WhyVijayanthSection } from "@/features/home/why-vijayanth-section";
import {
  getFeaturedProjects,
  getHomePageContent,
  getReviewsSectionContent,
  getServices,
  getSiteSettings,
} from "@/lib/data/content";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [home, settings] = await Promise.all([getHomePageContent(), getSiteSettings()]);
  return buildPageMetadata({ seo: home.seo, path: "/", siteName: settings.brandName });
}

export default async function Home() {
  const [settings, home, services, projects, reviews] = await Promise.all([
    getSiteSettings(),
    getHomePageContent(),
    getServices(),
    getFeaturedProjects(),
    getReviewsSectionContent(),
  ]);
  const label = settings.placeholderLabel;

  return (
    <>
      {/* Reviews and ratings are intentionally omitted: demo/sample reviews must
          never appear in structured data. Add only `verified` Google data here. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: settings.brandName,
          url: settings.siteUrl,
          email: settings.email,
          description: home.seo.description,
          address: { "@type": "PostalAddress", addressRegion: settings.address, addressCountry: "IN" },
        }}
      />
      <PageShell settings={settings} contact={home.contact} overlayHeader>
        <HeroSection content={home.hero} placeholderLabel={label} />
        <IntroSection content={home.intro} placeholderLabel={label} />
        <StatsSection content={home.stats} />
        <ServicesSection content={home.services} services={services} placeholderLabel={label} />
        <FeaturedProjectsSection content={home.projects} projects={projects} placeholderLabel={label} />
        <WhyVijayanthSection content={home.whyVijayanth} placeholderLabel={label} />
        <ProcessSection content={home.process} />
        <GallerySection content={home.gallery} placeholderLabel={label} />
        <ReviewsSection content={reviews} placeholderLabel={label} />
      </PageShell>
    </>
  );
}
