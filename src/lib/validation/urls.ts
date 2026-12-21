/*
 * URL validation for editable content. Any URL that will become a link target must pass one
 * of these checks before rendering, and future CMS writes must apply the same rules server-side.
 */

/** Parses an absolute URL, returning null for relative or malformed input. */
function parseUrl(value: string | undefined): URL | null {
  if (!value) return null;
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

/** True for absolute https URLs only (no javascript:, data:, or plain http). */
export function isSafeHttpsUrl(value: string | undefined): value is string {
  return parseUrl(value)?.protocol === "https:";
}

/**
 * True for safe link targets:
 * - site-relative paths ("/contact", not protocol-relative "//host")
 * - in-page anchors ("#section")
 * - http:// or https:// URLs
 * - tel: or mailto: contact links
 * Blocks unsafe schemes such as javascript:, data:, or vbscript:.
 */
export function isSafeLinkHref(value: string | undefined): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
  if (trimmed.startsWith("#")) return true;
  if (trimmed.toLowerCase().startsWith("tel:")) return trimmed.length > 4;
  if (trimmed.toLowerCase().startsWith("mailto:")) return trimmed.length > 7;
  const parsed = parseUrl(trimmed);
  return parsed?.protocol === "https:" || parsed?.protocol === "http:";
}

/**
 * Accepts only https Google Business Profile / Maps links, so the
 * "View Google Reviews" button stays disabled until a real URL is configured.
 */
export function isValidGoogleBusinessProfileUrl(url: string | undefined): url is string {
  const parsed = parseUrl(url);
  if (!parsed || parsed.protocol !== "https:") return false;
  const { hostname } = parsed;
  // google.com, google.co.in, google.com.au … — the registrable domain must end the hostname.
  return (
    /(^|\.)google\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(hostname) ||
    hostname === "g.page" ||
    hostname === "maps.app.goo.gl"
  );
}

/** Hosts allowed to serve embedded maps; must match `frame-src` in the CSP (`next.config.ts`). */
export const GOOGLE_MAPS_EMBED_HOSTS = ["www.google.com", "maps.google.com"] as const;

/** True only for https Google Maps "Embed a map" URLs (`https://www.google.com/maps/embed?…`). */
export function isGoogleMapsEmbedUrl(value: string | undefined): value is string {
  const parsed = parseUrl(value);
  if (!parsed || parsed.protocol !== "https:" || parsed.port) return false;
  return (
    (GOOGLE_MAPS_EMBED_HOSTS as readonly string[]).includes(parsed.hostname) &&
    parsed.pathname.startsWith("/maps/embed")
  );
}
