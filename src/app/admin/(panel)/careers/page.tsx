import type { Metadata } from "next";
import { saveCareersAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditableContent } from "@/lib/data/admin-content";
import { AdminPageIntro } from "@/components/admin/admin-page-intro";
import { CareersEditor } from "@/features/admin/careers-editor";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

export const metadata: Metadata = { title: "Careers" };

export default async function AdminCareersPage() {
  await requireAdmin();
  const { careers } = (await getEditableContent()).publicPages;

  return (
    <div className="flex flex-1 flex-col">
      <AdminPageIntro
        eyebrow="People"
        title="Careers"
        description="Banner, SEO, culture cards, job openings, empty state, and general enquiry copy."
      />
      <CareersEditor
        initial={{
          seo: careers.seo,
          banner: {
            heading: careers.banner.heading,
            lead: careers.banner.lead,
          },
          eyebrow: careers.eyebrow,
          heading: careers.heading,
          lead: careers.lead,
          jobsEyebrow: careers.jobsEyebrow,
          jobsHeading: careers.jobsHeading,
          emptyHeading: careers.emptyHeading,
          emptyLead: careers.emptyLead,
          enquiryHeading: careers.enquiryHeading,
          enquiryLead: careers.enquiryLead,
          enquiryAction: careers.enquiryAction,
          values: careers.values,
          jobs: [...careers.jobs].sort((a, b) => a.displayOrder - b.displayOrder),
        }}
        save={saveCareersAction}
      />
    </div>
  );
}
