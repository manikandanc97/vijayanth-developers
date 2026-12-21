"use client";

import { useMemo } from "react";
import Image from "next/image";
import { Maximize2 } from "lucide-react";
import { LightboxDialog, type LightboxSlide } from "@/components/shared/gallery-lightbox";
import { useLightboxDialog } from "@/components/shared/use-lightbox-dialog";
import { Badge } from "@/components/ui/badge";
import { revealIndex } from "@/lib/motion";
import type { ProjectGalleryItem, ProjectLabels } from "@/types/content";

export function ProjectGalleryGrid({
  items,
  heading,
  labels,
}: {
  items: ProjectGalleryItem[];
  heading: string;
  labels: Pick<ProjectLabels, "closeLabel" | "previousLabel" | "nextLabel">;
}) {
  const {
    dialogRef,
    stageRef,
    activeIndex,
    openLightbox,
    closeLightbox,
    showPrev,
    showNext,
    handleKeyDown,
    handleClose,
  } = useLightboxDialog(items.length);

  const lightboxSlides = useMemo<LightboxSlide[]>(
    () =>
      items.map((item) => ({
        src: item.src,
        alt: item.alt,
        caption: item.alt,
        badge: item.category,
        badgeClassName: item.category ? "capitalize" : undefined,
      })),
    [items]
  );

  if (!items.length) return null;

  return (
    <section aria-labelledby="project-gallery-heading" className="bg-background py-section">
      <div className="page-container">
        <div data-reveal="left" className="flex flex-col items-start gap-2">
          <h2 id="project-gallery-heading" className="type-h2 text-primary">
            {heading}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <button
              key={`${item.src}-${index}`}
              type="button"
              data-reveal="gallery"
              style={revealIndex(index % 6)}
              onClick={() => openLightbox(index)}
              aria-label={`Zoom image: ${item.alt}`}
              aria-haspopup="dialog"
              className="interaction-image-group group relative block aspect-[4/3] w-full overflow-hidden rounded-card border border-border/70 bg-secondary text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                loading="lazy"
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                className="interaction-image-zoom object-cover"
              />
              {item.category ? (
                <Badge
                  variant="outline"
                  className="pointer-events-none absolute top-3 left-3 border-white/25 bg-foreground/70 capitalize text-primary-foreground backdrop-blur-xs"
                >
                  {item.category}
                </Badge>
              ) : null}
              <span
                aria-hidden="true"
                className="interaction-expand-icon pointer-events-none absolute right-3 bottom-3 inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-background/90 text-foreground shadow-xs"
              >
                <Maximize2 className="size-3.5" strokeWidth={1.75} />
              </span>
            </button>
          ))}
        </div>
      </div>

      <LightboxDialog
        dialogRef={dialogRef}
        stageRef={stageRef}
        ariaLabel={heading}
        items={lightboxSlides}
        activeIndex={activeIndex}
        closeLabel={labels.closeLabel}
        previousLabel={labels.previousLabel}
        nextLabel={labels.nextLabel}
        onClose={handleClose}
        onRequestClose={closeLightbox}
        onPrev={showPrev}
        onNext={showNext}
        onKeyDown={handleKeyDown}
      />
    </section>
  );
}
