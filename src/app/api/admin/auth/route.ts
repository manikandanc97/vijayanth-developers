import { NextResponse } from "next/server";
import { apiError as error, isSameOriginRequest as isSameOrigin, readJsonBody } from "@/lib/admin/api-guard";
import { adminSessionCookieOptions, isAdminAuthConfigured, verifyAdminCredentials } from "@/lib/admin/auth";
import { ADMIN_SESSION_COOKIE, createSessionToken } from "@/lib/admin/session-token";

/*
 * TEMPORARY demo admin auth endpoint.
 *   POST   { username, password } → sets the HttpOnly session cookie
 *   DELETE                        → clears it (logout)
 */

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 60_000;
const attempts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  if (attempts.size > 1000) {
    for (const [storedKey, stored] of attempts) if (stored.resetAt < now) attempts.delete(storedKey);
  }
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return error("Request blocked.", 403);
  if (!isAdminAuthConfigured()) return error("Admin sign-in is not configured on this server.", 503);

  const clientKey = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (isRateLimited(clientKey)) return error("Too many attempts. Please wait a minute and try again.", 429);

  const body = (await readJsonBody(request)) as { username?: unknown; password?: unknown } | null;
  const username = typeof body?.username === "string" ? body.username.trim().slice(0, 100) : "";
  const password = typeof body?.password === "string" ? body.password.slice(0, 200) : "";
  if (!username || !password) return error("Enter your username and password.", 400);

  if (!(await verifyAdminCredentials(username, password))) return error("Invalid username or password.", 401);

  attempts.delete(clientKey);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, await createSessionToken(username), adminSessionCookieOptions);
  return response;
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return error("Request blocked.", 403);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", { ...adminSessionCookieOptions, maxAge: 0 });
  return response;
}
