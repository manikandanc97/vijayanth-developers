import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { RevealObserver } from "@/components/motion/reveal-observer";
import { ContactSection } from "@/components/sections/contact-section";
import { FeaturedProjectsSection } from "@/components/sections/featured-projects-section";
import { GallerySection } from "@/components/sections/gallery-section";
import { HeroSection } from "@/components/sections/hero-section";
import { IntroSection } from "@/components/sections/intro-section";
import { ProcessSection } from "@/components/sections/process-section";
import { ReviewsSection } from "@/components/sections/reviews-section";
import { ServicesSection } from "@/components/sections/services-section";
import { StatsSection } from "@/components/sections/stats-section";
import { WhyVijayanthSection } from "@/components/sections/why-vijayanth-section";
import {
  getFeaturedProjects,
  getHomePageContent,
  getReviewsSectionContent,
  getServices,
  getSiteSettings,
} from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const [home, settings] = await Promise.all([getHomePageContent(), getSiteSettings()]);

  return {
    title: home.seo.title,
    description: home.seo.description,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url: "/",
      siteName: settings.brandName,
      title: home.seo.title,
      description: home.seo.description,
      locale: "en_IN",
    },
  };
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

  // Reviews and ratings are intentionally omitted: demo/sample reviews must
  // never appear in structured data. Add only `verified` Google data here.
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.brandName,
    url: settings.siteUrl,
    email: settings.email,
    description: home.seo.description,
    address: { "@type": "PostalAddress", addressLocality: settings.address, addressCountry: "IN" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <SiteHeader settings={settings} />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <HeroSection content={home.hero} placeholderLabel={label} />
        <IntroSection content={home.intro} placeholderLabel={label} />
        <StatsSection content={home.stats} />
        <ServicesSection content={home.services} services={services} placeholderLabel={label} />
        <FeaturedProjectsSection
          content={home.projects}
          projects={projects}
          placeholderLabel={label}
        />
        <WhyVijayanthSection content={home.whyVijayanth} placeholderLabel={label} />
        <ProcessSection content={home.process} />
        <GallerySection content={home.gallery} placeholderLabel={label} />
        <ReviewsSection content={reviews} placeholderLabel={label} />
        <ContactSection content={home.contact} settings={settings} />
      </main>
      <SiteFooter settings={settings} />
      {/* Last in the tree: its effect runs only after every section above has hydrated. */}
      <RevealObserver />
    </>
  );
}
