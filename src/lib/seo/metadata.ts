import type { Metadata } from "next";
import type { ImageAsset, SeoMetadata } from "@/types/content";

/**
 * Builds consistent page metadata (title, description, canonical, Open Graph).
 * Every public route should use this so canonical and Open Graph values never drift apart.
 * `path` is site-relative; `metadataBase` in the root layout resolves it to an absolute URL.
 */
export function buildPageMetadata({
  seo,
  path,
  siteName,
  type = "website",
  image,
  publishedTime,
}: {
  seo: SeoMetadata;
  path: string;
  siteName: string;
  type?: "website" | "article";
  image?: ImageAsset;
  publishedTime?: string;
}): Metadata {
  const images = image ? [{ url: image.src, width: image.width, height: image.height, alt: image.alt }] : undefined;

  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: path },
    openGraph:
      type === "article"
        ? { type, url: path, siteName, title: seo.title, description: seo.description, locale: "en_IN", publishedTime, images }
        : { type, url: path, siteName, title: seo.title, description: seo.description, locale: "en_IN", images },
  };
}
