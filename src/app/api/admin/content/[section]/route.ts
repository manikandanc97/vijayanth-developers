import {
  apiError,
  apiOk,
  authorizeAdminApi,
  handleAdminApiError,
  readJsonBody,
  revalidateCmsContent,
} from "@/lib/admin/api-guard";
import {
  getEditableContent,
  saveAboutPage,
  saveBlogsPage,
  saveCareers,
  saveGalleryPage,
  saveHomePage,
  saveServices,
  saveSettings,
} from "@/lib/data/admin-content";

/*
 * Dynamic section endpoint:
 *   GET       /api/admin/content/[section]   → returns the current editable section payload
 *   PUT/PATCH /api/admin/content/[section]   → validates, persists, and revalidates public pages
 *
 * Supported sections: home, about, services, gallery, careers, blogs-page, settings
 */

interface RouteContext {
  params: Promise<{ section: string }>;
}

const SECTION_PATHS: Record<string, string[]> = {
  home: ["/"],
  about: ["/about"],
  services: ["/", "/services"],
  gallery: ["/gallery"],
  careers: ["/careers"],
  "blogs-page": ["/blogs"],
  settings: ["/", "/contact"],
};

export async function GET(request: Request, context: RouteContext) {
  const auth = await authorizeAdminApi(request);
  if ("response" in auth) return auth.response;

  const { section } = await context.params;
  try {
    const content = await getEditableContent();
    switch (section) {
      case "home":
        return apiOk(content.home);
      case "about":
        return apiOk(content.about);
      case "services":
        return apiOk({ services: content.services, serviceDetails: content.publicPages.serviceDetails });
      case "gallery":
        return apiOk(content.publicPages.gallery);
      case "careers":
        return apiOk(content.publicPages.careers);
      case "blogs-page":
        return apiOk(content.publicPages.blogs);
      case "settings":
        return apiOk({ settings: content.settings, contactPage: content.publicPages.contact });
      default:
        return apiError(`Unknown content section "${section}".`, 404);
    }
  } catch (error) {
    return handleAdminApiError(`content/${section}`, error);
  }
}

async function handleWrite(request: Request, context: RouteContext) {
  const auth = await authorizeAdminApi(request, { requireSameOrigin: true });
  if ("response" in auth) return auth.response;

  const { section } = await context.params;
  const body = await readJsonBody(request);
  if (body === null) return apiError("Invalid JSON request body.", 400);

  try {
    switch (section) {
      case "home":
        await saveHomePage(body);
        break;
      case "about":
        await saveAboutPage(body);
        break;
      case "services":
        await saveServices(body);
        break;
      case "gallery":
        await saveGalleryPage(body);
        break;
      case "careers":
        await saveCareers(body);
        break;
      case "blogs-page":
        await saveBlogsPage(body);
        break;
      case "settings":
        await saveSettings(body);
        break;
      default:
        return apiError(`Unknown content section "${section}".`, 404);
    }

    revalidateCmsContent(SECTION_PATHS[section] ?? []);
    return apiOk({ section }, `Updated "${section}" content.`);
  } catch (error) {
    return handleAdminApiError(`content/${section}`, error);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  return handleWrite(request, context);
}

export async function PATCH(request: Request, context: RouteContext) {
  return handleWrite(request, context);
}
