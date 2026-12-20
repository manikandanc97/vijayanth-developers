import {
  apiError,
  apiOk,
  authorizeAdminApi,
  handleAdminApiError,
  readJsonBody,
  revalidateCmsContent,
} from "@/lib/admin/api-guard";
import { getEditableContent, saveGallery, saveGalleryPage } from "@/lib/data/admin-content";

/*
 * Gallery API.
 *   GET       /api/admin/gallery  → full gallery page content & ordered items
 *   PUT/PATCH /api/admin/gallery  → updates gallery items array OR full gallery page payload
 */

export async function GET(request: Request) {
  const auth = await authorizeAdminApi(request);
  if ("response" in auth) return auth.response;

  try {
    const content = await getEditableContent();
    return apiOk(content.publicPages.gallery);
  } catch (error) {
    return handleAdminApiError("gallery", error);
  }
}

async function handleWrite(request: Request) {
  const auth = await authorizeAdminApi(request, { requireSameOrigin: true });
  if ("response" in auth) return auth.response;

  const body = await readJsonBody(request);
  if (body === null) return apiError("Invalid JSON request body.", 400);

  try {
    if (Array.isArray(body)) {
      await saveGallery(body);
    } else {
      await saveGalleryPage(body);
    }
    revalidateCmsContent(["/", "/gallery"]);
    return apiOk(undefined, "Gallery saved.");
  } catch (error) {
    return handleAdminApiError("gallery", error);
  }
}

export async function PUT(request: Request) {
  return handleWrite(request);
}

export async function PATCH(request: Request) {
  return handleWrite(request);
}
