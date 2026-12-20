import { serializeJsonLd, type JsonLdObject } from "@/lib/seo/structured-data";

/** The only place the site renders inline JSON-LD; input is serialized and `<`-escaped. */
export function JsonLd({ data }: { data: JsonLdObject }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
