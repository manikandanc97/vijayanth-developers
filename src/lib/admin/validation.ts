import type {
  ActionLink,
  FaqItem,
  FeatureItem,
  ImageAsset,
  SeoMetadata,
  ServiceFeatureIcon,
} from "@/types/content";
import { isSafeHttpsUrl, isSafeLinkHref } from "@/lib/validation/urls";

/*
 * Server-side validation primitives for admin (CMS) writes. Every parser rebuilds values from
 * known keys only, trims strings and enforces size limits, so unexpected fields never reach
 * storage. Errors carry a field path and a safe, human-readable message.
 */

export class CmsValidationError extends Error {}

type Obj = Record<string, unknown>;

function fail(path: string, message: string): never {
  throw new CmsValidationError(`${path}: ${message}`);
}

export function obj(value: unknown, path: string): Obj {
  if (typeof value !== "object" || value === null || Array.isArray(value)) fail(path, "must be an object");
  return value as Obj;
}

interface StrOptions {
  max?: number;
  required?: boolean;
}

/** Required, trimmed string. */
export function str(value: unknown, path: string, { max = 500, required = true }: StrOptions = {}): string {
  if (value === undefined || value === null) value = "";
  if (typeof value !== "string") fail(path, "must be text");
  const trimmed = value.trim();
  if (required && !trimmed) fail(path, "is required");
  if (trimmed.length > max) fail(path, `must be at most ${max} characters`);
  return trimmed;
}

/** Optional string: empty input becomes `undefined`. */
export function optStr(value: unknown, path: string, max = 500): string | undefined {
  return str(value, path, { max, required: false }) || undefined;
}

export function bool(value: unknown, path: string): boolean {
  if (value === undefined) return false;
  if (typeof value !== "boolean") fail(path, "must be true or false");
  return value;
}

export function int(value: unknown, path: string, min = 0, max = 100_000): number {
  const num = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof num !== "number" || !Number.isInteger(num)) fail(path, "must be a whole number");
  if (num < min || num > max) fail(path, `must be between ${min} and ${max}`);
  return num;
}

export function oneOf<T extends string>(value: unknown, path: string, options: readonly T[]): T {
  if (typeof value !== "string" || !options.includes(value as T)) {
    fail(path, `must be one of: ${options.join(", ")}`);
  }
  return value as T;
}

export function optOneOf<T extends string>(value: unknown, path: string, options: readonly T[]): T | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  return oneOf(value, path, options);
}

export function list<T>(
  value: unknown,
  path: string,
  parse: (item: unknown, itemPath: string) => T,
  { min = 0, max = 100 }: { min?: number; max?: number } = {}
): T[] {
  if (value === undefined || value === null) value = [];
  if (!Array.isArray(value)) fail(path, "must be a list");
  if (value.length < min) fail(path, `needs at least ${min} item(s)`);
  if (value.length > max) fail(path, `allows at most ${max} items`);
  return value.map((item, index) => parse(item, `${path}[${index + 1}]`));
}

/** Rejects duplicate values of `key` within a list. */
export function assertUnique<T>(items: T[], key: (item: T) => string, path: string): void {
  const seen = new Set<string>();
  for (const item of items) {
    const value = key(item);
    if (seen.has(value)) fail(path, `"${value}" is used more than once`);
    seen.add(value);
  }
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slug(value: unknown, path: string): string {
  const result = str(value, path, { max: 120 });
  if (!SLUG_PATTERN.test(result)) fail(path, "use lowercase letters, numbers and single hyphens only");
  return result;
}

export function recordId(value: unknown, path: string): string {
  const result = str(value, path, { max: 120 });
  if (!/^[a-z0-9][a-z0-9-]*$/.test(result)) fail(path, "is not a valid id");
  return result;
}

/** Converts free text into a URL slug ("Sri Sakthi Nagar" → "sri-sakthi-nagar"). */
export function toSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

/** Link target: site-relative path, #anchor, http(s):// URL, tel:, or mailto: link. */
export function href(value: unknown, path: string, options?: { optional?: boolean }): string {
  if (options?.optional) {
    const optionalResult = optStr(value, path, 500);
    if (!optionalResult) return "";
    if (!isSafeLinkHref(optionalResult)) fail(path, "must start with /, #, https://, http://, tel:, or mailto:");
    return optionalResult;
  }
  const result = str(value, path, { max: 500 });
  if (!isSafeLinkHref(result)) fail(path, "must start with /, #, https://, http://, tel:, or mailto:");
  return result;
}

export function optHttpsUrl(value: unknown, path: string): string | undefined {
  const result = optStr(value, path, 1000);
  if (result && !isSafeHttpsUrl(result)) fail(path, "must be an https:// link");
  return result;
}

/** Image paths must be site-relative `/public` paths or safe `https://` URLs (e.g. Supabase Storage). */
export function imageSrc(value: unknown, path: string): string {
  const result = str(value, path, { max: 500 });
  if (result.startsWith("/")) {
    if (result.startsWith("//") || result.includes("..")) {
      fail(path, "must be a valid site path such as /images/projects/photo.webp");
    }
    return result;
  }
  if (isSafeHttpsUrl(result)) {
    return result;
  }
  fail(path, "must be a site path (/images/...) or an https:// image URL");
}

export function image(value: unknown, path: string): ImageAsset {
  const input = obj(value, path);
  const result: ImageAsset = {
    src: imageSrc(input.src, `${path} image path`),
    alt: str(input.alt, `${path} alt text`, { max: 250 }),
    width: int(input.width, `${path} width`, 1, 10_000),
    height: int(input.height, `${path} height`, 1, 10_000),
  };
  if (input.placeholder === true) result.placeholder = true;
  return result;
}

/** Merges an edited label/href onto an existing link, preserving non-editable keys. */
export function action(
  value: unknown,
  path: string,
  existing?: ActionLink,
  options?: { optionalHref?: boolean }
): ActionLink {
  const input = obj(value, path);
  return {
    ...existing,
    label: str(input.label, `${path} label`, { max: 80 }),
    href: href(input.href, `${path} link`, { optional: options?.optionalHref }),
  };
}

export function seo(value: unknown, path: string): SeoMetadata {
  const input = obj(value, path);
  return {
    title: str(input.title, `${path} title`, { max: 120 }),
    description: str(input.description, `${path} description`, { max: 320 }),
  };
}

export const SERVICE_FEATURE_ICONS = [
  "location",
  "connectivity",
  "information",
  "potential",
  "site",
  "layout",
  "roads",
  "clarity",
  "access",
  "home",
  "architecture",
  "living",
  "city",
  "planning",
  "design",
  "communication",
  "care",
  "interest",
  "verified",
  "guidance",
  "notice",
] as const satisfies readonly ServiceFeatureIcon[];

export function featureItem(value: unknown, path: string): FeatureItem {
  const input = obj(value, path);
  const result: FeatureItem = {
    id: recordId(input.id, `${path} id`),
    title: str(input.title, `${path} title`, { max: 120 }),
    description: str(input.description, `${path} description`, { max: 600 }),
  };
  const icon = optOneOf(input.icon, `${path} icon`, SERVICE_FEATURE_ICONS);
  if (icon) result.icon = icon;
  return result;
}

export function faqItem(value: unknown, path: string): FaqItem {
  const input = obj(value, path);
  return {
    id: recordId(input.id, `${path} id`),
    question: str(input.question, `${path} question`, { max: 250 }),
    answer: str(input.answer, `${path} answer`, { max: 1500 }),
  };
}

/**
 * Projects never carry pricing. Rejects price, cost, EMI, rate or currency wording in the
 * short label/value fields where financial figures would otherwise slip in.
 */
const FINANCIAL_PATTERN = /₹|\brs\.?\s*\d|\b(price|prices|pricing|cost|costs|emi|rate|rates|lakh|lakhs|crore|crores|per\s+sq\.?\s*ft)\b/i;

export function assertNonFinancial(value: string | undefined, path: string): void {
  if (value && FINANCIAL_PATTERN.test(value)) {
    fail(path, "pricing or financial details are not allowed on projects");
  }
}
