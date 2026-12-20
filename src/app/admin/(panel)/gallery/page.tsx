import type { Metadata } from "next";
import { saveGalleryPageAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditableContent } from "@/lib/data/admin-content";
import { AdminPageIntro } from "@/components/admin/admin-page-intro";
import { GalleryEditor } from "@/features/admin/gallery-editor";
import type { GalleryPageEditorInput } from "@/types/admin";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

export const metadata: Metadata = { title: "Gallery" };

export default async function AdminGalleryPage() {
  await requireAdmin();
  const { gallery } = (await getEditableContent()).publicPages;
  const initial: GalleryPageEditorInput = {
    seo: gallery.seo,
    banner: {
      heading: gallery.banner.heading,
      lead: gallery.banner.lead,
    },
    eyebrow: gallery.eyebrow,
    heading: gallery.heading,
    lead: gallery.lead,
    visualDisclosure: gallery.visualDisclosure,
    allCategoriesLabel: gallery.allCategoriesLabel,
    items: [...gallery.items]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((item) => ({
        id: item.id,
        image: item.image,
        caption: item.caption,
        category: item.category,
        isIllustrative: item.isIllustrative ?? false,
      })),
  };

  return (
    <div className="flex flex-1 flex-col">
      <AdminPageIntro
        eyebrow="Media"
        title="Gallery"
        description="Gallery images, captions, order, page header copy, and SEO."
      />
      <GalleryEditor
        initial={initial}
        categories={gallery.categories.map((category) => ({ value: category.id, label: category.label }))}
        save={saveGalleryPageAction}
      />
    </div>
  );
}
