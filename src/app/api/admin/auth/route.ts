import { NextResponse } from "next/server";
import { apiError as error } from "@/lib/admin/api-guard";
import {
  adminSessionCookieOptions,
  authenticateAdmin,
  isAdminAuthConfigured,
} from "@/lib/admin/auth";
import { ADMIN_SESSION_COOKIE, createSessionToken } from "@/lib/admin/session-token";
import {
  checkAndRecordAdminLoginAttempt,
  clearAdminLoginAttempts,
} from "@/lib/supabase/server";
import {
  extractClientIp,
  isSameOriginRequest as isSameOrigin,
  readJsonBodyWithLimit,
} from "@/lib/security/request";

/*
 * Admin auth endpoint.
 *   POST   { username, password } → sets the HttpOnly session cookie
 *   DELETE                        → clears it (logout)
 *
 * Rate limiting is backed by Supabase `public.admin_login_attempts` (serverless-safe)
 * when configured, with an in-memory fallback for local/offline development.
 */

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 60_000;
const MAX_BODY_BYTES = 4 * 1024;
const attempts = new Map<string, { count: number; resetAt: number }>();

function isMemoryRateLimited(key: string): boolean {
  const now = Date.now();
  if (attempts.size > 1000) {
    for (const [storedKey, stored] of attempts) {
      if (stored.resetAt < now) attempts.delete(storedKey);
    }
  }
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

async function isRateLimited(clientKey: string): Promise<boolean> {
  const dbResult = await checkAndRecordAdminLoginAttempt(clientKey, MAX_ATTEMPTS, WINDOW_MS);
  if (dbResult !== null) return dbResult.limited;
  return isMemoryRateLimited(clientKey);
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return error("Request blocked.", 403);
  if (!isAdminAuthConfigured()) return error("Admin sign-in is not configured on this server.", 503);

  const clientKey = extractClientIp(request);
  if (await isRateLimited(clientKey)) {
    return error("Too many attempts. Please wait a minute and try again.", 429);
  }

  const parsed = await readJsonBodyWithLimit(request, MAX_BODY_BYTES);
  if (!parsed.ok) return error(parsed.error, parsed.status);
  const body = parsed.value as { username?: unknown; password?: unknown } | null;
  const username = typeof body?.username === "string" ? body.username.trim().slice(0, 100) : "";
  const password = typeof body?.password === "string" ? body.password.slice(0, 200) : "";
  if (!username || !password) return error("Enter your username and password.", 400);

  const result = await authenticateAdmin(username, password);
  if (result === "unconfigured") {
    return error("Admin sign-in is not configured on this server.", 503);
  }
  if (result === "invalid") {
    return error("Invalid username or password.", 401);
  }

  attempts.delete(clientKey);
  await clearAdminLoginAttempts(clientKey);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(
    ADMIN_SESSION_COOKIE,
    await createSessionToken(username),
    adminSessionCookieOptions
  );
  return response;
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return error("Request blocked.", 403);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", { ...adminSessionCookieOptions, maxAge: 0 });
  return response;
}
