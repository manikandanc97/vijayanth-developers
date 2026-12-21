import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  constantTimeDigestEqual,
  hashAdminPassword,
  resolveEnvAdminCredentials,
  verifyAdminPasswordHash,
} from "@/lib/admin/password";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  getAdminSessionSecret,
  verifySessionToken,
} from "@/lib/admin/session-token";
import {
  readAdminCredentialsFromSupabase,
  upsertAdminCredentialsToSupabase,
} from "@/lib/supabase/server";

/*
 * Server-only admin authentication helpers.
 *
 * Checks Supabase `public.admin_credentials` (RLS-locked, service-role only, scrypt-hashed)
 * first, falling back to `ADMIN_USERNAME` / `ADMIN_PASSWORD` env vars.
 * Demo defaults (`admin` / `admin@123`) are strictly disabled when `NODE_ENV === "production"`.
 */

export async function getActiveAdminCredentialsInfo(): Promise<{
  username: string;
  updatedAt: string | null;
  source: "supabase" | "env";
}> {
  const stored = await readAdminCredentialsFromSupabase();
  if (stored) {
    return {
      username: stored.username,
      updatedAt: stored.updated_at ?? null,
      source: "supabase",
    };
  }
  const envCreds = resolveEnvAdminCredentials();
  return {
    username: envCreds?.username ?? "",
    updatedAt: null,
    source: "env",
  };
}

/**
 * Checks sign-in credentials with a single credential-store read: Supabase scrypt hash first,
 * else env vars. Returns `"unconfigured"` when no credentials exist (e.g. production without
 * `ADMIN_USERNAME` / `ADMIN_PASSWORD`, where the demo fallback is disabled).
 */
export async function authenticateAdmin(
  username: string,
  password: string
): Promise<"ok" | "invalid" | "unconfigured"> {
  const stored = await readAdminCredentialsFromSupabase();
  if (stored) {
    const userOk = constantTimeDigestEqual(username, stored.username);
    const passwordOk = verifyAdminPasswordHash(password, stored.password_hash);
    return userOk && passwordOk ? "ok" : "invalid";
  }
  const envCreds = resolveEnvAdminCredentials();
  if (!envCreds) return "unconfigured";
  const userOk = constantTimeDigestEqual(username, envCreds.username);
  const passwordOk = constantTimeDigestEqual(password, envCreds.password);
  return userOk && passwordOk ? "ok" : "invalid";
}

/**
 * Verifies only the current admin password against the active credential store
 * (Supabase scrypt hash first, else env fallback; demo defaults disabled in production).
 */
export async function verifyCurrentAdminPassword(currentPassword: string): Promise<{
  ok: boolean;
  storedHash: string | null;
}> {
  const stored = await readAdminCredentialsFromSupabase();
  if (stored) {
    return {
      ok: verifyAdminPasswordHash(currentPassword, stored.password_hash),
      storedHash: stored.password_hash,
    };
  }
  const envCreds = resolveEnvAdminCredentials();
  if (!envCreds) {
    return { ok: false, storedHash: null };
  }
  return {
    ok: constantTimeDigestEqual(currentPassword, envCreds.password),
    storedHash: null,
  };
}

export async function saveNewAdminCredentials(input: {
  username: string;
  newPassword?: string;
  existingPasswordHash: string | null;
  currentPassword: string;
}): Promise<{ username: string; updatedAt: string }> {
  const passwordHash = input.newPassword
    ? hashAdminPassword(input.newPassword)
    : input.existingPasswordHash ?? hashAdminPassword(input.currentPassword);
  return upsertAdminCredentialsToSupabase({
    username: input.username,
    passwordHash,
  });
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
