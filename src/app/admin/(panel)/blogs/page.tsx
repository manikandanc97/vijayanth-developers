import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { deleteBlogArticleAction, saveBlogsPageAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditableContent } from "@/lib/data/admin-content";
import { formatPublicationDate } from "@/lib/format";
import { AdminPageIntro } from "@/components/admin/admin-page-intro";
import { BlogsPageEditor } from "@/features/admin/blogs-page-editor";
import { DeleteRecordButton } from "@/components/admin/delete-record-button";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

export const metadata: Metadata = { title: "Blogs" };

export default async function AdminBlogsPage() {
  await requireAdmin();
  const content = await getEditableContent();
  const blogs = content.publicPages.blogs;
  const categories = blogs.categories;
  const articles = [...content.blogArticles].sort((a, b) => a.displayOrder - b.displayOrder);
  const categoryLabel = (id: string) => categories.find((category) => category.id === id)?.label ?? id;

  return (
    <div className="grid gap-8 pb-12">
      <AdminPageIntro
        eyebrow="Journal"
        title="Blogs"
        description="Articles, categories, featured article, page header copy, and publishing status."
        actions={
          <Link href="/admin/blogs/new" className={buttonVariants({ size: "sm" })}>
            <Plus aria-hidden /> New article
          </Link>
        }
      />

      <ul className="grid gap-3">
        {articles.map((article) => (
          <li key={article.id} className="flex flex-wrap items-center gap-4 rounded-card border border-border bg-card p-4">
            <div className="min-w-56 flex-1">
              <p className="flex items-center gap-2 font-heading text-xl font-semibold">
                {article.title}
                {article.featured && <Star aria-label="Featured" className="size-4 shrink-0 fill-electric text-electric" />}
              </p>
              <p className="type-small text-muted-foreground">
                {categoryLabel(article.category)} · {formatPublicationDate(article.publicationDate)} · Order {article.displayOrder}
              </p>
            </div>
            <Badge variant={article.status === "published" ? "electric" : "status"}>
              {article.status === "published" ? "Published" : "Draft"}
            </Badge>
            <div className="flex items-center gap-1">
              <Link href={`/admin/blogs/${article.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                <Pencil aria-hidden /> Edit
              </Link>
              <DeleteRecordButton id={article.id} name={article.title} remove={deleteBlogArticleAction} compact />
            </div>
          </li>
        ))}
        {articles.length === 0 && (
          <li className="rounded-card border border-dashed border-border p-10 text-center text-muted-foreground">No articles yet.</li>
        )}
      </ul>

      <BlogsPageEditor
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
      />
    </div>
  );
}
