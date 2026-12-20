import type { BreadcrumbItem } from "@/types/content";

/** A schema.org object ready for `<JsonLd>`. Only verified business data may be placed here. */
export type JsonLdObject = Record<string, unknown> & { "@type": string };

/**
 * BreadcrumbList from the same crumbs the visible banner renders, so the two never disagree.
 * The current page (last crumb) resolves to `currentPath`.
 */
export function buildBreadcrumbJsonLd(siteUrl: string, crumbs: BreadcrumbItem[], currentPath: string): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => {
      const isLast = index === crumbs.length - 1;
      const path = isLast ? currentPath : crumb.href;
      return {
        "@type": "ListItem",
        position: index + 1,
        name: crumb.label,
        ...(path !== undefined ? { item: path === "/" ? siteUrl : `${siteUrl}${path}` } : {}),
      };
    }),
  };
}

/** Serializes JSON-LD for an inline script, escaping `<` so content can never close the tag. */
export function serializeJsonLd(data: JsonLdObject): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
