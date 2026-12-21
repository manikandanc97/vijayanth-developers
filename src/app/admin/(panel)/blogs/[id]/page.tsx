import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { deleteBlogArticleAction, saveBlogArticleAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditableContent } from "@/lib/data/admin-content";
import { AdminPageIntro } from "@/components/admin/admin-page-intro";
import { BlogEditor } from "@/features/admin/blog-editor";
import { DeleteRecordButton } from "@/components/admin/delete-record-button";
import type { BlogArticleInput } from "@/types/admin";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

export const metadata: Metadata = { title: "Edit article" };

export default async function AdminBlogEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const content = await getEditableContent();
  const categories = content.publicPages.blogs.categories;
  const isNew = id === "new";
  const article = isNew ? undefined : content.blogArticles.find((item) => item.id === id);
  if (!isNew && !article) notFound();

  const initial: BlogArticleInput = article ?? {
    id: "",
    slug: "",
    title: "",
    excerpt: "",
    category: categories[0]?.id ?? "real-estate",
    publicationDate: new Date().toISOString().slice(0, 10),
    readingTimeMinutes: 3,
    image: { src: "", alt: "", width: 1200, height: 800 },
    authorName: "Vijayanth Editorial Team",
    introParagraph: "",
    sections: [],
    body: [],
    relatedSlugs: [],
    status: "published",
    featured: false,
    displayOrder: content.blogArticles.reduce((max, item) => Math.max(max, item.displayOrder), 0) + 1,
    seo: { title: "", description: "" },
  };

  return (
    <div>
      <Link
        href="/admin/blogs"
        className="mb-4 inline-flex items-center justify-center gap-2 type-small text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="h-4 w-4 shrink-0" /> Back to Articles
      </Link>
      <AdminPageIntro
        eyebrow={isNew ? "New article" : "Edit article"}
        title={article?.title ?? "Create New Article"}
        actions={
          article && (
            <DeleteRecordButton
              id={article.id}
              name={article.title}
              remove={deleteBlogArticleAction}
              redirectTo="/admin/blogs"
            />
          )
        }
      />
      <BlogEditor
        key={initial.id || "new"}
        initial={initial}
        categories={categories}
        save={saveBlogArticleAction}
      />
    </div>
  );
}
