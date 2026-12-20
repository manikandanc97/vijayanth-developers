import {
  apiError,
  apiOk,
  authorizeAdminApi,
  handleAdminApiError,
  readJsonBody,
  revalidateCmsContent,
} from "@/lib/admin/api-guard";
import { deleteBlogArticle, getEditableContent, upsertBlogArticle } from "@/lib/data/admin-content";

/*
 * Blogs CRUD API.
 *   GET    /api/admin/blogs            → list all articles + categories
 *   POST   /api/admin/blogs            → create article
 *   PUT    /api/admin/blogs            → update article (requires `id`)
 *   DELETE /api/admin/blogs?id=<id>    → delete article
 */

export async function GET(request: Request) {
  const auth = await authorizeAdminApi(request);
  if ("response" in auth) return auth.response;

  try {
    const content = await getEditableContent();
    const articles = [...content.blogArticles].sort((a, b) => a.displayOrder - b.displayOrder);
    return apiOk({ articles, categories: content.publicPages.blogs.categories, page: content.publicPages.blogs });
  } catch (error) {
    return handleAdminApiError("blogs", error);
  }
}

async function handleUpsert(request: Request, status: number) {
  const auth = await authorizeAdminApi(request, { requireSameOrigin: true });
  if ("response" in auth) return auth.response;

  const body = await readJsonBody(request);
  if (body === null) return apiError("Invalid JSON request body.", 400);

  try {
    const id = await upsertBlogArticle(body);
    revalidateCmsContent(["/blogs"]);
    return apiOk({ id }, "Article saved.", status);
  } catch (error) {
    return handleAdminApiError("blogs", error);
  }
}

export async function POST(request: Request) {
  return handleUpsert(request, 201);
}

export async function PUT(request: Request) {
  return handleUpsert(request, 200);
}

export async function DELETE(request: Request) {
  const auth = await authorizeAdminApi(request, { requireSameOrigin: true });
  if ("response" in auth) return auth.response;

  const url = new URL(request.url);
  const queryId = url.searchParams.get("id");
  const body = queryId ? null : ((await readJsonBody(request)) as { id?: unknown } | null);
  const id = queryId ?? (typeof body?.id === "string" ? body.id : "");
  if (!id) return apiError("Article id is required.", 400);

  try {
    await deleteBlogArticle(id);
    revalidateCmsContent(["/blogs"]);
    return apiOk({ id }, "Article deleted.");
  } catch (error) {
    return handleAdminApiError("blogs", error);
  }
}
