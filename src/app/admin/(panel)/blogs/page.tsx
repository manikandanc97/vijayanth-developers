import type { Metadata } from "next";
import {
  deleteBlogArticleAction,
  saveBlogArticleAction,
  saveBlogsPageAction,
} from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditableContent } from "@/lib/data/admin-content";
import { BlogsPageEditor } from "@/features/admin/blogs-page-editor";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

export const metadata: Metadata = { title: "Blogs" };

export default async function AdminBlogsPage() {
  await requireAdmin();
  const content = await getEditableContent();
  const blogs = content.publicPages.blogs;
  const articles = [...content.blogArticles].sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <BlogsPageEditor
      articles={articles}
      initial={{
        seo: blogs.seo,
        banner: {
          heading: blogs.banner.heading,
          lead: blogs.banner.lead,
        },
        eyebrow: blogs.eyebrow,
        heading: blogs.heading,
        lead: blogs.lead,
        featuredLabel: blogs.featuredLabel,
        libraryEyebrow: blogs.libraryEyebrow,
        latestHeading: blogs.latestHeading,
        allCategoriesLabel: blogs.allCategoriesLabel,
        readMoreLabel: blogs.readMoreLabel,
        emptyHeading: blogs.emptyHeading,
        emptyLead: blogs.emptyLead,
        loadMoreLabel: blogs.loadMoreLabel ?? "Load More Articles",
        closingHeading: blogs.closingHeading ?? "Planning your next property step?",
        closingDescription:
          blogs.closingDescription ??
          "Speak with our team for practical guidance or browse our residential developments.",
        closingPrimaryAction: blogs.closingPrimaryAction ?? { label: "Enquire Now", href: "/contact" },
        closingSecondaryAction: blogs.closingSecondaryAction ?? { label: "View Projects", href: "/projects" },
        categories: blogs.categories,
      }}
      save={saveBlogsPageAction}
      saveArticle={saveBlogArticleAction}
      deleteArticle={deleteBlogArticleAction}
    />
  );
}
