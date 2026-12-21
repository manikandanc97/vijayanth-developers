import { createCrudHandlers } from "@/lib/admin/api-guard";
import { deleteBlogArticle, getEditableContent, upsertBlogArticle } from "@/lib/data/admin-content";

/*
 * Blogs CRUD API.
 *   GET    /api/admin/blogs            → list all articles + categories
 *   POST   /api/admin/blogs            → create article
 *   PUT    /api/admin/blogs            → update article (requires `id`)
 *   DELETE /api/admin/blogs?id=<id>    → delete article
 */

export const { GET, POST, PUT, DELETE } = createCrudHandlers({
  scope: "blogs",
  entityLabel: "Article",
  revalidatePaths: ["/blogs"],
  list: async () => {
    const content = await getEditableContent();
    const articles = [...content.blogArticles].sort((a, b) => a.displayOrder - b.displayOrder);
    return {
      articles,
      categories: content.publicPages.blogs.categories,
      page: content.publicPages.blogs,
    };
  },
  upsert: upsertBlogArticle,
  remove: deleteBlogArticle,
});
