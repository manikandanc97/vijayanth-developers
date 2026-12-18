import { GalleryLightbox } from "@/components/sections/gallery-lightbox";
import { SectionHeading } from "@/components/sections/section-heading";
import type { GallerySection as GalleryContent } from "@/types/content";

export function GallerySection({
  content,
  placeholderLabel,
}: {
  content: GalleryContent;
  placeholderLabel: string;
}) {
  if (content.items.length === 0) return null;

  const sortedItems = [...content.items].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );

  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-24 bg-background py-section"
    >
      <div className="page-container">
        <div className="mx-auto w-full max-w-[1154px]">
          <GalleryLightbox
            header={
              <SectionHeading
                id={`${content.anchorId}-heading`}
                eyebrow={content.eyebrow}
                heading={content.heading}
                lead={content.lead}
                placeholder={Boolean(content.placeholder)}
                placeholderLabel={placeholderLabel}
                revealVariant="right"
                className="max-w-2xl [&>h2]:type-h1 [&>p:first-child]:text-muted-foreground [&>p:last-child]:type-body [&>p:last-child]:text-muted-foreground"
              />
            }
            actionLabel={content.action.label}
            visualDisclosure={content.visualDisclosure}
            items={sortedItems}
            closeLabel={content.closeLabel}
            previousLabel={content.previousLabel}
            nextLabel={content.nextLabel}
          />
        </div>
      </div>
    </section>
  );
}
