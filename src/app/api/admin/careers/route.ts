import {
  apiError,
  apiOk,
  authorizeAdminApi,
  handleAdminApiError,
  readJsonBody,
  revalidateCmsContent,
} from "@/lib/admin/api-guard";
import { getEditableContent, saveCareers } from "@/lib/data/admin-content";

/*
 * Careers API.
 *   GET       /api/admin/careers  → full careers page content & job openings
 *   PUT/PATCH /api/admin/careers  → updates careers page, culture cards & job openings
 */

export async function GET(request: Request) {
  const auth = await authorizeAdminApi(request);
  if ("response" in auth) return auth.response;

  try {
    const content = await getEditableContent();
    return apiOk(content.publicPages.careers);
  } catch (error) {
    return handleAdminApiError("careers", error);
  }
}

async function handleWrite(request: Request) {
  const auth = await authorizeAdminApi(request, { requireSameOrigin: true });
  if ("response" in auth) return auth.response;

  const body = await readJsonBody(request);
  if (body === null) return apiError("Invalid JSON request body.", 400);

  try {
    await saveCareers(body);
    revalidateCmsContent(["/careers"]);
    return apiOk(undefined, "Careers saved.");
  } catch (error) {
    return handleAdminApiError("careers", error);
  }
}

export async function PUT(request: Request) {
  return handleWrite(request);
}

export async function PATCH(request: Request) {
  return handleWrite(request);
}
