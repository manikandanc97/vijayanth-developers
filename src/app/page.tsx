import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ContactSection } from "@/components/sections/contact-section";
import { FeaturedProjectsSection } from "@/components/sections/featured-projects-section";
import { HeroSection } from "@/components/sections/hero-section";
import { IntroSection } from "@/components/sections/intro-section";
import { ServicesSection } from "@/components/sections/services-section";
import { StrengthsSection } from "@/components/sections/strengths-section";
import {
  getFeaturedProjects,
  getHomePageContent,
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
  const [settings, home, services, projects] = await Promise.all([
    getSiteSettings(),
    getHomePageContent(),
    getServices(),
    getFeaturedProjects(),
  ]);
  const label = settings.placeholderLabel;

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
        <ServicesSection content={home.services} services={services} placeholderLabel={label} />
        <FeaturedProjectsSection
          content={home.projects}
          projects={projects}
          placeholderLabel={label}
        />
        <StrengthsSection content={home.strengths} placeholderLabel={label} />
        <ContactSection content={home.contact} settings={settings} />
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
