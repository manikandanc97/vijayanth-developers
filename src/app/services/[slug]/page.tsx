import type { Metadata } from "next";
import type { ComponentType } from "react";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { RevealObserver } from "@/components/motion/reveal-observer";
import { ContactSection } from "@/components/shared/contact-section";
import { JsonLd } from "@/components/shared/json-ld";
import { PageBanner } from "@/components/shared/page-banner";
import { ServiceDetailSkeleton } from "@/components/shared/page-skeletons";
import { ApartmentSalesService } from "@/features/services/apartment-sales-service";
import { PlottedDevelopmentService } from "@/features/services/plotted-development-service";
import { RealEstateService } from "@/features/services/real-estate-service";
import { ResidentialConstructionService } from "@/features/services/residential-construction-service";
import type { ServiceTemplateProps } from "@/features/services/service-parts";
import {
  getContactCta,
  getProjectsBySlugs,
  getServiceDetail,
  getServiceDetailLabels,
  getServiceDetails,
  getSiteSettings,
} from "@/lib/data/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import type { ServiceDetailTemplate } from "@/types/content";

type ServicePageProps = { params: Promise<{ slug: string }> };

const TEMPLATES: Record<ServiceDetailTemplate, ComponentType<ServiceTemplateProps>> = {
  "real-estate": RealEstateService,
  "plotted-development": PlottedDevelopmentService,
  "residential-construction": ResidentialConstructionService,
  "apartment-sales": ApartmentSalesService,
};

export async function generateStaticParams() {
  return (await getServiceDetails()).map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const [content, settings] = await Promise.all([getServiceDetail(slug), getSiteSettings()]);
  if (!content) return {};
  return buildPageMetadata({ seo: content.seo, path: `/services/${slug}`, siteName: settings.brandName });
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const settings = await getSiteSettings();

  return (
    <PageShell settings={settings} withRevealObserver={false}>
      <Suspense fallback={<ServiceDetailSkeleton />}>
        <ServiceDetail params={params} settings={settings} />
      </Suspense>
    </PageShell>
  );
}

/* Streams inside Suspense; owns its CTA and RevealObserver so copy and reveals match this service. */
async function ServiceDetail({
  params,
  settings,
}: ServicePageProps & { settings: Awaited<ReturnType<typeof getSiteSettings>> }) {
  const { slug } = await params;
  const [content, labels] = await Promise.all([getServiceDetail(slug), getServiceDetailLabels()]);
  if (!content) notFound();
  const [projects, contact] = await Promise.all([
    getProjectsBySlugs(content.relatedProjectSlugs ?? []),
    getContactCta(content.contactCta),
  ]);
  const Template = TEMPLATES[content.template];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(settings.siteUrl, content.banner.breadcrumbs, `/services/${slug}`)} />
      <PageBanner content={content.banner} leadClassName="text-pretty" />
      <Template content={content} projects={projects} labels={labels} />
      <ContactSection content={contact} settings={settings} />
      <RevealObserver />
    </>
  );
}
