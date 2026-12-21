import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "admin@123";
const SCRYPT_KEY_LENGTH = 64;

export function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

export function constantTimeDigestEqual(a: string, b: string): boolean {
  return timingSafeEqual(digest(a), digest(b));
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

/**
 * Resolves fallback admin credentials from environment variables.
 * In production, demo credentials (`admin` / `admin@123`) are strictly disabled:
 * both `ADMIN_USERNAME` and `ADMIN_PASSWORD` must be explicitly configured.
 */
export function resolveEnvAdminCredentials(
  env: Record<string, string | undefined> = process.env
): { username: string; password: string } | null {
  const configuredUser = env.ADMIN_USERNAME?.trim();
  const configuredPassword = env.ADMIN_PASSWORD;

  if (configuredUser && configuredPassword) {
    return { username: configuredUser, password: configuredPassword };
  }

  if (env.NODE_ENV === "production") {
    return null;
  }

  return {
    username: configuredUser || DEMO_USERNAME,
    password: configuredPassword || DEMO_PASSWORD,
  };
}
