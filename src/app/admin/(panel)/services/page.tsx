import type { Metadata } from "next";
import { saveServicesAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditableContent } from "@/lib/data/admin-content";
import { AdminPageIntro } from "@/components/admin/admin-page-intro";
import { ServicesEditor } from "@/features/admin/services-editor";
import type { ServiceEditorItem } from "@/types/admin";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

export const metadata: Metadata = { title: "Services" };

export default async function AdminServicesPage() {
  await requireAdmin();
  const content = await getEditableContent();
  const initial: ServiceEditorItem[] = content.services.map((service) => {
    const detail = content.publicPages.serviceDetails.find((page) => `/services/${page.slug}` === service.action.href);
    return {
      card: { id: service.id, title: service.title, description: service.description, status: service.status, image: service.image },
      detail: detail
        ? {
            slug: detail.slug,
            banner: {
              heading: detail.banner.heading,
              lead: detail.banner.lead,
            },
            primaryAction: detail.primaryAction,
            eyebrow: detail.eyebrow,
            heading: detail.heading,
            headingAccent: detail.headingAccent,
            introduction: detail.introduction,
            status: detail.status,
            seo: detail.seo,
            featuresEyebrow: detail.featuresEyebrow,
            featuresHeading: detail.featuresHeading,
            featuresLead: detail.featuresLead,
            features: detail.features,
            approachEyebrow: detail.approachEyebrow,
            approachHeading: detail.approachHeading,
            approachLead: detail.approachLead,
            approach: detail.approach,
            projectsEyebrow: detail.projectsEyebrow,
            projectsHeading: detail.projectsHeading,
            interestHeading: detail.interestHeading,
            interestLead: detail.interestLead,
            faqs: detail.faqs,
          }
        : null,
    };
  });

  return (
    <div>
      <AdminPageIntro
        eyebrow="Services"
        title="Services"
        description="Real Estate, Plotted Development, Residential Construction and Apartment Sales: cards and detail pages."
      />
      <ServicesEditor initial={initial} save={saveServicesAction} />
    </div>
  );
}
