import type { Metadata } from "next";
import { saveHomePageAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditableContent } from "@/lib/data/admin-content";
import { AdminPageIntro } from "@/components/admin/admin-page-intro";
import { HomeEditor } from "@/features/admin/home-editor";
import type { HomePageEditorInput } from "@/types/admin";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

export const metadata: Metadata = { title: "Home Page" };

export default async function AdminHomePage() {
  await requireAdmin();
  const { home } = await getEditableContent();
  const initial: HomePageEditorInput = {
    seo: home.seo,
    heroSlides: home.hero.slides,
    intro: {
      eyebrow: home.intro.eyebrow,
      heading: home.intro.heading,
      lead: home.intro.lead,
      description: home.intro.description,
      action: home.intro.action,
      image: home.intro.image,
      vision: home.intro.vision,
      values: home.intro.values,
    },
    stats: home.stats.items,
    servicesSection: {
      eyebrow: home.services.eyebrow,
      heading: home.services.heading,
      headingAccent: home.services.headingAccent,
      lead: home.services.lead,
      action: home.services.action,
    },
    projectsSection: {
      eyebrow: home.projects.eyebrow,
      heading: home.projects.heading,
      lead: home.projects.lead,
      locations: home.projects.locations,
      action: home.projects.action,
      defaultActionLabel: home.projects.defaultActionLabel,
    },
    whyVijayanth: {
      eyebrow: home.whyVijayanth.eyebrow,
      heading: home.whyVijayanth.heading,
      lead: home.whyVijayanth.lead,
      image: home.whyVijayanth.image,
      locationCard: home.whyVijayanth.locationCard,
      features: home.whyVijayanth.features,
    },
    process: {
      eyebrow: home.process.eyebrow,
      heading: home.process.heading,
      lead: home.process.lead,
      steps: home.process.steps,
      image: home.process.image,
    },
    gallerySection: {
      eyebrow: home.gallery.eyebrow,
      heading: home.gallery.heading,
      lead: home.gallery.lead,
      action: home.gallery.action,
      visualDisclosure: home.gallery.visualDisclosure,
      items: [...home.gallery.items].sort((a, b) => a.displayOrder - b.displayOrder),
    },
    reviewsSection: {
      eyebrow: home.reviews.eyebrow,
      heading: home.reviews.heading,
      lead: home.reviews.lead,
      action: home.reviews.action,
    },
    contact: {
      eyebrow: home.contact.eyebrow,
      heading: home.contact.heading,
      lead: home.contact.lead,
      addressLabel: home.contact.addressLabel,
      primaryAction: home.contact.primaryAction,
      secondaryAction: home.contact.secondaryAction,
      image: home.contact.image,
    },
  };

  return (
    <div className="flex flex-1 flex-col">
      <AdminPageIntro
        eyebrow="Pages"
        title="Home Page"
        description="Hero carousel, intro, highlights, services, projects, why Vijayanth, process, gallery, reviews, CTA, and SEO."
      />
      <HomeEditor initial={initial} save={saveHomePageAction} />
    </div>
  );
}
