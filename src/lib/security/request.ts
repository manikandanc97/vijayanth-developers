/*
 * Request-level security helpers shared by public and admin route handlers (CSRF origin check,
 * client IP for rate limiting, size-capped JSON parsing). No secrets, no admin logic.
 */

const WRITE_METHODS = new Set(["POST", "PUT", "DELETE", "PATCH"]);

/**
 * Rejects cross-site requests (CSRF) by checking `Sec-Fetch-Site` on write requests
 * and comparing the `Origin` header with the `Host` header when present.
 */
export function isSameOriginRequest(request: Request): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (WRITE_METHODS.has(request.method.toUpperCase()) && secFetchSite === "cross-site") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

/**
 * Extracts a client IP for rate limiting, preferring `x-real-ip` and otherwise
 * the last entry in `x-forwarded-for` (least spoofable behind standard reverse proxies).
 */
export function extractClientIp(request: Request): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
  }

  return "local";
}

export type JsonBodyResult =
  | { ok: true; value: unknown }
  | { ok: false; status: 400 | 413; error: string };

/**
 * Reads a JSON request body without buffering more than `maxBytes`. Rejects oversized bodies
 * (declared `Content-Length` or streamed bytes) with 413 and malformed JSON with 400.
 */
export async function readJsonBodyWithLimit(request: Request, maxBytes: number): Promise<JsonBodyResult> {
  const tooLarge = { ok: false, status: 413, error: "Request body is too large." } as const;
  const invalid = { ok: false, status: 400, error: "Invalid request payload." } as const;

  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) return tooLarge;
  if (!request.body) return invalid;

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return tooLarge;
      }
      chunks.push(value);
    }
  } catch {
    return invalid;
  }

  const bytes = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return { ok: true, value: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    return invalid;
  }
}
