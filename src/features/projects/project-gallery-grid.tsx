"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const openLightbox = useCallback(
    (index: number) => {
      if (items.length === 0) return;
      setActiveIndex(Math.max(0, Math.min(index, items.length - 1)));
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) dialog.showModal();
    },
    [items.length]
  );

  const closeLightbox = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    setActiveIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null || items.length <= 1 ? prev : (prev - 1 + items.length) % items.length
    );
  }, [items.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null || items.length <= 1 ? prev : (prev + 1) % items.length
    );
  }, [items.length]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const handlePointerDown = (event: PointerEvent) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!inside && event.target === dialog) dialog.close();
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    return () => dialog.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showNext();
    }
  };

  if (!items.length) return null;

  const currentItem = activeIndex !== null ? items[activeIndex] ?? null : null;
  const hasMultiple = items.length > 1;

  return (
    <section aria-labelledby="project-gallery-heading" className="bg-background py-section">
      <div className="page-container">
        <div className="flex flex-col items-start gap-2">
          <h2 id="project-gallery-heading" className="type-h2 text-primary">
            {heading}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <button
              key={`${item.src}-${index}`}
              type="button"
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

      <dialog
        ref={dialogRef}
        closedby="any"
        aria-label={heading}
        onClose={() => setActiveIndex(null)}
        onKeyDown={handleKeyDown}
        className="m-0 h-dvh max-h-none w-dvw max-w-none bg-transparent p-4 text-primary-foreground backdrop:bg-foreground/92 backdrop:backdrop-blur-xs open:flex open:items-center open:justify-center sm:p-6"
      >
        {currentItem && activeIndex !== null ? (
          <div
            ref={stageRef}
            className="relative flex h-full w-full max-w-6xl flex-col items-center justify-between gap-4 py-2"
          >
            <div className="flex w-full items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="type-meta rounded-badge border border-primary-foreground/20 bg-foreground/75 px-3 py-1.5 text-primary-foreground tabular-nums">
                  {activeIndex + 1} / {items.length}
                </span>
                {currentItem.category ? (
                  <Badge
                    variant="outline"
                    className="border-primary-foreground/25 bg-foreground/75 capitalize text-primary-foreground"
                  >
                    {currentItem.category}
                  </Badge>
                ) : null}
              </div>

              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={closeLightbox}
                aria-label={labels.closeLabel}
                autoFocus
                className="border border-border/20 bg-background text-foreground hover:bg-secondary"
              >
                <X className="size-5" />
              </Button>
            </div>

            <div className="relative flex min-h-0 w-full flex-1 items-center justify-center gap-3 sm:gap-5">
              {hasMultiple ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={showPrev}
                  aria-label={labels.previousLabel}
                  className="hidden shrink-0 border border-border/20 bg-background text-foreground hover:bg-secondary sm:inline-flex"
                >
                  <ChevronLeft className="size-5" />
                </Button>
              ) : null}

              <div className="relative aspect-[4/3] w-full max-w-4xl overflow-hidden rounded-image bg-foreground/50">
                <Image
                  src={currentItem.src}
                  alt={currentItem.alt}
                  fill
                  sizes="(min-width: 1280px) 896px, 95vw"
                  priority
                  className="object-contain"
                />
              </div>

              {hasMultiple ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={showNext}
                  aria-label={labels.nextLabel}
                  className="hidden shrink-0 border border-border/20 bg-background text-foreground hover:bg-secondary sm:inline-flex"
                >
                  <ChevronRight className="size-5" />
                </Button>
              ) : null}
            </div>

            <div className="flex w-full flex-col items-center gap-3">
              <p className="type-small max-w-2xl text-center text-primary-foreground/90">
                {currentItem.alt}
              </p>

              {hasMultiple ? (
                <div className="flex items-center gap-3 sm:hidden">
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    onClick={showPrev}
                    aria-label={labels.previousLabel}
                    className="bg-background text-foreground hover:bg-secondary"
                  >
                    <ChevronLeft className="size-5" />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    onClick={showNext}
                    aria-label={labels.nextLabel}
                    className="bg-background text-foreground hover:bg-secondary"
                  >
                    <ChevronRight className="size-5" />
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </dialog>
    </section>
  );
}
