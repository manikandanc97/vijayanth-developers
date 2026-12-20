import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  getAdminSessionSecret,
  verifySessionToken,
} from "@/lib/admin/session-token";

/*
 * TEMPORARY demo admin authentication (single shared account).
 *
 * Swap for Supabase Auth later by replacing `verifyAdminCredentials` (sign-in) and
 * `getAdminSession` (session read); `requireAdmin()` callers stay unchanged.
 * Defaults to admin / admin@123; override with ADMIN_USERNAME / ADMIN_PASSWORD.
 */

const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "admin@123";

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USERNAME || DEMO_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD || DEMO_PASSWORD;
  const userOk = timingSafeEqual(digest(username), digest(expectedUser));
  const passwordOk = timingSafeEqual(digest(password), digest(expectedPassword));
  return userOk && passwordOk;
}

export function isAdminAuthConfigured(): boolean {
  return getAdminSessionSecret() !== null;
}

export const adminSessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
};

export async function getAdminSession(): Promise<{ sub: string } | null> {
  await connection();
  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

/** Authorization gate for every admin page and Server Action. Redirects when signed out. */
export async function requireAdmin(): Promise<{ sub: string }> {
  await connection();
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
