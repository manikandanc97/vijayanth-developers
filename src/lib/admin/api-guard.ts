import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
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

/** Rejects cross-site requests (CSRF) by comparing the Origin header with the Host header. */
export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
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

export async function readJsonBody(request: Request): Promise<unknown> {
  return request.json().catch(() => null);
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
