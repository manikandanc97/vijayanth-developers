import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { isSameOriginRequest, readJsonBodyWithLimit } from "@/lib/security/request";
import { CMS_CACHE_TAG } from "@/lib/data/cms-store";
import { CmsValidationError } from "@/lib/admin/validation";

/*
 * Shared security & cache-revalidation helpers for `/api/admin/*` route handlers.
 * Every write endpoint checks same-origin, verifies the signed HttpOnly admin cookie,
 * validates input server-side, and invalidates the public content cache immediately.
 */

export function apiError(message: string, status: number) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export function apiOk<T>(data?: T, message?: string, status = 200) {
  return NextResponse.json(
    {
      ok: true,
      ...(message ? { message } : {}),
      ...(data !== undefined ? { data } : {}),
    },
    { status }
  );
}

/** Authenticates an `/api/admin/*` request using the signed HttpOnly admin cookie. */
export async function authorizeAdminApi(
  request: Request,
  { requireSameOrigin = false }: { requireSameOrigin?: boolean } = {}
): Promise<{ session: { sub: string } } | { response: NextResponse }> {
  if (requireSameOrigin && !isSameOriginRequest(request)) {
    return { response: apiError("Request blocked.", 403) };
  }
  const session = await getAdminSession();
  if (!session) {
    return { response: apiError("Unauthorized. Please sign in to /admin.", 401) };
  }
  return { session };
}

/** Largest accepted admin JSON payload (whole-page editors stay far below this). */
const MAX_ADMIN_JSON_BYTES = 1024 * 1024;

/** Parses a size-capped JSON body; returns `null` when it is malformed or too large. */
export async function readJsonBody(request: Request): Promise<unknown> {
  const parsed = await readJsonBodyWithLimit(request, MAX_ADMIN_JSON_BYTES);
  return parsed.ok ? parsed.value : null;
}

/** Invalidates the tagged public content cache immediately and revalidates affected paths. */
export function revalidateCmsContent(paths: string[] = []) {
  revalidateTag(CMS_CACHE_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  for (const path of paths) {
    revalidatePath(path);
  }
}

export function handleAdminApiError(scope: string, error: unknown) {
  if (error instanceof CmsValidationError) {
    return apiError(error.message, 400);
  }
  console.error(`[api/admin/${scope}]`, error);
  return apiError("Something went wrong while processing the request.", 500);
}

/** Creates standard authenticated GET / POST / PUT / DELETE handlers for a CMS collection route. */
export function createCrudHandlers<TList>({
  scope,
  entityLabel,
  revalidatePaths,
  list,
  upsert,
  remove,
}: {
  scope: string;
  entityLabel: string;
  revalidatePaths: string[];
  list: () => Promise<TList>;
  upsert: (body: unknown) => Promise<string>;
  remove: (id: string) => Promise<void>;
}) {
  async function handleUpsert(request: Request, status: number) {
    const auth = await authorizeAdminApi(request, { requireSameOrigin: true });
    if ("response" in auth) return auth.response;

    const body = await readJsonBody(request);
    if (body === null) return apiError("Invalid JSON request body.", 400);

    try {
      const id = await upsert(body);
      revalidateCmsContent(revalidatePaths);
      return apiOk({ id }, `${entityLabel} saved.`, status);
    } catch (error) {
      return handleAdminApiError(scope, error);
    }
  }

  return {
    async GET(request: Request) {
      const auth = await authorizeAdminApi(request);
      if ("response" in auth) return auth.response;

      try {
        return apiOk(await list());
      } catch (error) {
        return handleAdminApiError(scope, error);
      }
    },
    POST: (request: Request) => handleUpsert(request, 201),
    PUT: (request: Request) => handleUpsert(request, 200),
    async DELETE(request: Request) {
      const auth = await authorizeAdminApi(request, { requireSameOrigin: true });
      if ("response" in auth) return auth.response;

      const url = new URL(request.url);
      const queryId = url.searchParams.get("id");
      const body = queryId ? null : ((await readJsonBody(request)) as { id?: unknown } | null);
      const id = queryId ?? (typeof body?.id === "string" ? body.id : "");
      if (!id) return apiError(`${entityLabel} id is required.`, 400);

      try {
        await remove(id);
        revalidateCmsContent(revalidatePaths);
        return apiOk({ id }, `${entityLabel} deleted.`);
      } catch (error) {
        return handleAdminApiError(scope, error);
      }
    },
  };
}
