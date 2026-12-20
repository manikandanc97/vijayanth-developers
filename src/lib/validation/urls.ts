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

/** True for site-relative paths ("/brochures/x.pdf", not protocol-relative "//host") or https URLs. */
export function isSafeLinkHref(value: string | undefined): value is string {
  if (!value) return false;
  if (value.startsWith("/")) return !value.startsWith("//");
  return isSafeHttpsUrl(value);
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
