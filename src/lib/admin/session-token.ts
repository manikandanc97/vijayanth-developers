/*
 * Signed admin session tokens (HMAC-SHA256 via Web Crypto), shared by `src/proxy.ts` and the
 * server-only auth helpers. Not marked `server-only` because Proxy imports it; never import it
 * from a Client Component.
 *
 * TEMPORARY demo auth: replace with Supabase Auth sessions when the CMS backend lands.
 */

export const ADMIN_SESSION_COOKIE = "vd_admin_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

const DEV_FALLBACK_SECRET = "dev-only-vijayanth-admin-session-secret-do-not-use-in-production";
const encoder = new TextEncoder();

interface SessionPayload {
  sub: string;
  exp: number;
}

/** `ADMIN_SESSION_SECRET` (32+ chars) is required in production; development uses a fixed fallback. */
export function getAdminSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  return process.env.NODE_ENV === "production" ? null : DEV_FALLBACK_SECRET;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): string {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  return atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
}

async function sign(data: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toBase64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(data))));
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken(subject: string): Promise<string> {
  const secret = getAdminSessionSecret();
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured");
  const payload: SessionPayload = { sub: subject, exp: Date.now() + ADMIN_SESSION_MAX_AGE_SECONDS * 1000 };
  const encoded = toBase64Url(encoder.encode(JSON.stringify(payload)));
  return `${encoded}.${await sign(encoded, secret)}`;
}

/** Returns the session subject for a valid, unexpired token; otherwise `null`. */
export async function verifySessionToken(token: string | undefined): Promise<{ sub: string } | null> {
  const secret = getAdminSessionSecret();
  if (!secret || !token) return null;
  const [encoded, signature, extra] = token.split(".");
  if (!encoded || !signature || extra !== undefined) return null;
  if (!constantTimeEqual(signature, await sign(encoded, secret))) return null;
  try {
    const payload = JSON.parse(fromBase64Url(encoded)) as Partial<SessionPayload>;
    if (typeof payload.sub !== "string" || typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    return { sub: payload.sub };
  } catch {
    return null;
  }
}
