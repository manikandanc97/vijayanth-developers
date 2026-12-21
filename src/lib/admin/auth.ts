import "server-only";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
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
 * first, falling back to `ADMIN_USERNAME` / `ADMIN_PASSWORD` env vars (or demo defaults)
 * only when no DB credentials record exists yet.
 */

const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "admin@123";
const SCRYPT_KEY_LENGTH = 64;

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** Hashes a password with Node.js built-in scrypt and a random 16-byte salt (`saltHex:hashHex`). */
export function hashAdminPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, SCRYPT_KEY_LENGTH).toString("hex");
  return `${salt}:${derived}`;
}

/** Verifies a plaintext password against a stored `saltHex:hashHex` scrypt hash using constant-time compare. */
export function verifyAdminPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const expected = Buffer.from(expectedHex, "hex");
    const derived = scryptSync(password, salt, expected.length);
    if (expected.length !== derived.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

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
  return {
    username: process.env.ADMIN_USERNAME || DEMO_USERNAME,
    updatedAt: null,
    source: "env",
  };
}

export async function verifyAdminCredentials(username: string, password: string): Promise<boolean> {
  const stored = await readAdminCredentialsFromSupabase();
  if (stored) {
    const userOk = timingSafeEqual(digest(username), digest(stored.username));
    const passwordOk = verifyAdminPasswordHash(password, stored.password_hash);
    return userOk && passwordOk;
  }
  const expectedUser = process.env.ADMIN_USERNAME || DEMO_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD || DEMO_PASSWORD;
  const userOk = timingSafeEqual(digest(username), digest(expectedUser));
  const passwordOk = timingSafeEqual(digest(password), digest(expectedPassword));
  return userOk && passwordOk;
}

/**
 * Verifies only the current admin password against the active credential store
 * (Supabase scrypt hash first, else env/demo fallback).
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
  const expectedPassword = process.env.ADMIN_PASSWORD || DEMO_PASSWORD;
  return {
    ok: timingSafeEqual(digest(currentPassword), digest(expectedPassword)),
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
