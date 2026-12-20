import {
  apiError,
  apiOk,
  authorizeAdminApi,
  handleAdminApiError,
  readJsonBody,
  revalidateCmsContent,
} from "@/lib/admin/api-guard";
import { deleteProject, getEditableContent, upsertProject } from "@/lib/data/admin-content";

/*
 * Projects CRUD API (strictly non-financial).
 *   GET    /api/admin/projects            → list all projects
 *   POST   /api/admin/projects            → create project
 *   PUT    /api/admin/projects            → update project (requires `id`)
 *   DELETE /api/admin/projects?id=<id>    → delete project
 */

export async function GET(request: Request) {
  const auth = await authorizeAdminApi(request);
  if ("response" in auth) return auth.response;

  try {
    const content = await getEditableContent();
    const projects = [...content.projects].sort((a, b) => a.displayOrder - b.displayOrder);
    return apiOk(projects);
  } catch (error) {
    return handleAdminApiError("projects", error);
  }
}

async function handleUpsert(request: Request, status: number) {
  const auth = await authorizeAdminApi(request, { requireSameOrigin: true });
  if ("response" in auth) return auth.response;

  const body = await readJsonBody(request);
  if (body === null) return apiError("Invalid JSON request body.", 400);

  try {
    const id = await upsertProject(body);
    revalidateCmsContent(["/", "/projects"]);
    return apiOk({ id }, "Project saved.", status);
  } catch (error) {
    return handleAdminApiError("projects", error);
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
  if (!id) return apiError("Project id is required.", 400);

  try {
    await deleteProject(id);
    revalidateCmsContent(["/", "/projects"]);
    return apiOk({ id }, "Project deleted.");
  } catch (error) {
    return handleAdminApiError("projects", error);
  }
}
