import type { Metadata } from "next";
import { saveAboutPageAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditableContent } from "@/lib/data/admin-content";
import { AdminPageIntro } from "@/components/admin/admin-page-intro";
import { AboutEditor } from "@/features/admin/about-editor";
import type { AboutPageEditorInput } from "@/types/admin";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

export const metadata: Metadata = { title: "About Page" };

export default async function AdminAboutPage() {
  await requireAdmin();
  const { about } = await getEditableContent();
  const initial: AboutPageEditorInput = {
    seo: about.seo,
    banner: {
      heading: about.banner.heading,
      lead: about.banner.lead,
    },
    story: {
      eyebrow: about.story.eyebrow,
      headingLead: about.story.headingLead,
      headingAccent: about.story.headingAccent,
      description: about.story.description,
      image: about.story.image,
    },
    journey: {
      eyebrow: about.journey.eyebrow,
      headingLead: about.journey.headingLead,
      headingAccent: about.journey.headingAccent,
      lead: about.journey.lead,
      milestones: about.journey.milestones,
    },
    visionMission: {
      eyebrow: about.visionMission.eyebrow,
      headingLead: about.visionMission.headingLead,
      headingAccent: about.visionMission.headingAccent,
      image: about.visionMission.image,
      items: about.visionMission.items,
    },
    commitments: {
      eyebrow: about.commitments.eyebrow,
      headingLead: about.commitments.headingLead,
      headingAccent: about.commitments.headingAccent,
      lead: about.commitments.lead,
      items: about.commitments.items,
    },
    contactCta: about.contactCta,
  };

  return (
    <div className="flex flex-1 flex-col">
      <AdminPageIntro
        eyebrow="Pages"
        title="About Page"
        description="Banner, SEO, company story, journey milestones, vision & mission, core values, and closing CTA."
      />
      <AboutEditor initial={initial} save={saveAboutPageAction} />
    </div>
  );
}
