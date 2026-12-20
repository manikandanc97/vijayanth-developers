import {
  apiError,
  apiOk,
  authorizeAdminApi,
  handleAdminApiError,
  readJsonBody,
  revalidateCmsContent,
} from "@/lib/admin/api-guard";
import { getEditableContent, saveSettings } from "@/lib/data/admin-content";

/*
 * Global Settings & Contact API.
 *   GET       /api/admin/settings  → site settings + contact page copy
 *   PUT/PATCH /api/admin/settings  → updates settings, header/footer, WhatsApp, socials & contact page
 */

export async function GET(request: Request) {
  const auth = await authorizeAdminApi(request);
  if ("response" in auth) return auth.response;

  try {
    const content = await getEditableContent();
    return apiOk({ settings: content.settings, contactPage: content.publicPages.contact });
  } catch (error) {
    return handleAdminApiError("settings", error);
  }
}

async function handleWrite(request: Request) {
  const auth = await authorizeAdminApi(request, { requireSameOrigin: true });
  if ("response" in auth) return auth.response;

  const body = await readJsonBody(request);
  if (body === null) return apiError("Invalid JSON request body.", 400);

  try {
    await saveSettings(body);
    revalidateCmsContent(["/", "/contact"]);
    return apiOk(undefined, "Settings saved.");
  } catch (error) {
    return handleAdminApiError("settings", error);
  }
}

export async function PUT(request: Request) {
  return handleWrite(request);
}

export async function PATCH(request: Request) {
  return handleWrite(request);
}
