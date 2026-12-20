"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Maximize2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { GalleryGridPlacement, GalleryItem } from "@/types/content";
import { revealIndex } from "@/lib/motion";

interface GalleryLightboxProps {
  header: ReactNode;
  actionLabel: string;
  visualDisclosure: string;
  items: GalleryItem[];
  closeLabel: string;
  previousLabel: string;
  nextLabel: string;
}

const PLACEMENT_CLASSES: Record<GalleryGridPlacement, string> = {
  "slot-1-tall-left":
    "aspect-4/3 lg:aspect-auto lg:h-full lg:col-start-1 lg:col-span-1 lg:row-start-1 lg:row-span-2",
  "slot-2-top-mid":
    "aspect-4/3 lg:aspect-auto lg:h-full lg:col-start-2 lg:col-span-1 lg:row-start-1 lg:row-span-1",
  "slot-3-wide-top-right":
    "aspect-4/3 lg:aspect-auto lg:h-full lg:col-start-3 lg:col-span-2 lg:row-start-1 lg:row-span-1",
  "slot-4-mid-left":
    "aspect-4/3 lg:aspect-auto lg:h-full lg:col-start-2 lg:col-span-1 lg:row-start-2 lg:row-span-1",
  "slot-5-mid-center":
    "aspect-4/3 lg:aspect-auto lg:h-full lg:col-start-3 lg:col-span-1 lg:row-start-2 lg:row-span-1",
  "slot-6-tall-right":
    "aspect-4/3 lg:aspect-auto lg:h-full lg:col-start-4 lg:col-span-1 lg:row-start-2 lg:row-span-2",
  "slot-7-wide-bottom-left":
    "aspect-4/3 lg:aspect-auto lg:h-full lg:col-start-1 lg:col-span-2 lg:row-start-3 lg:row-span-1",
  "slot-8-bottom-center":
    "aspect-4/3 lg:aspect-auto lg:h-full lg:col-start-3 lg:col-span-1 lg:row-start-3 lg:row-span-1",
};

const MOBILE_FEATURED_ORDER = [2, 0, 1, 3] as const;

const MOBILE_PLACEMENT_CLASSES = [
  "col-span-2 aspect-[16/10]",
  "aspect-[3/4]",
  "aspect-[3/4]",
  "col-span-2 aspect-[16/10]",
] as const;

function getImageSizes(placement: GalleryGridPlacement): string {
  if (
    placement === "slot-3-wide-top-right" ||
    placement === "slot-7-wide-bottom-left"
  ) {
    return "(min-width: 1280px) 567px, (min-width: 1024px) 48vw, 50vw";
  }
  return "(min-width: 1280px) 274px, (min-width: 1024px) 24vw, 50vw";
}

export function GalleryLightbox({
  header,
  actionLabel,
  visualDisclosure,
  items,
  closeLabel,
  previousLabel,
  nextLabel,
}: GalleryLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const availableItems = useMemo(
    () => items.filter((item) => Boolean(item.image.src)),
    [items]
  );

  const mobileFeaturedItems = useMemo(
    () =>
      MOBILE_FEATURED_ORDER.map((index) => items[index]).filter(
        (item): item is GalleryItem => Boolean(item)
      ),
    [items]
  );

  const availableIndexById = useMemo(() => {
    const map = new Map<string, number>();
    availableItems.forEach((item, index) => {
      map.set(item.id, index);
    });
    return map;
  }, [availableItems]);

  const openLightbox = useCallback(
    (index: number) => {
      if (availableItems.length === 0) return;
      const safeIndex = Math.max(0, Math.min(index, availableItems.length - 1));
      setActiveIndex(safeIndex);
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) {
        dialog.showModal();
      }
    },
    [availableItems.length]
  );

  const closeLightbox = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setActiveIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || availableItems.length <= 1) return prev;
      return (prev - 1 + availableItems.length) % availableItems.length;
    });
  }, [availableItems.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || availableItems.length <= 1) return prev;
      return (prev + 1) % availableItems.length;
    });
  }, [availableItems.length]);

  // Progressive-enhancement fallback for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const handlePointerDown = (event: PointerEvent) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const insideStage =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!insideStage && event.target === dialog) {
        dialog.close();
      }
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

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) {
        showPrev();
      } else {
        showNext();
      }
    }
  };

  const currentItem =
    activeIndex !== null ? availableItems[activeIndex] ?? null : null;
  const hasMultiple = availableItems.length > 1;

  return (
    <>
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        {header}
        <Button
          type="button"
          variant="default"
          data-reveal=""
          style={revealIndex(1)}
          onClick={() => openLightbox(0)}
          disabled={availableItems.length === 0}
          className="hidden shrink-0 lg:inline-flex"
        >
          {actionLabel}
          <ArrowRight aria-hidden data-icon="inline-end" />
        </Button>
      </div>

      {/* Four-image editorial bento for mobile and tablet. */}
      <div className="mt-8 grid min-w-0 grid-cols-2 gap-3 [--motion-stagger:90ms] lg:hidden">
        {mobileFeaturedItems.map((item, index) => {
          const availableIdx = availableIndexById.get(item.id);

          if (availableIdx !== undefined && item.image.src) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openLightbox(availableIdx)}
                aria-label={`View gallery image: ${item.caption}`}
                aria-haspopup="dialog"
                aria-controls="gallery-lightbox"
                aria-expanded={activeIndex === availableIdx}
                data-image-reveal=""
                style={revealIndex(index)}
                className={cn(
                  "interaction-image-group group relative block min-w-0 overflow-hidden rounded-image bg-secondary text-left after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border-2 after:border-transparent after:transition-colors after:duration-(--duration-base) after:ease-(--ease-standard) hover:after:border-electric active:after:bg-electric-subtle aria-expanded:after:border-electric",
                  MOBILE_PLACEMENT_CLASSES[index]
                )}
              >
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  loading="lazy"
                  sizes={
                    index === 0 || index === 3
                      ? "(max-width: 1023px) calc(100vw - 40px), 1px"
                      : "(max-width: 1023px) calc((100vw - 52px) / 2), 1px"
                  }
                  className="interaction-image-zoom object-cover object-center"
                />
                <span
                  aria-hidden="true"
                  className="interaction-expand-icon pointer-events-none absolute right-2.5 bottom-2.5 z-10 inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-background/90 text-foreground shadow-xs"
                >
                  <Maximize2 className="size-3.5" strokeWidth={1.75} />
                </span>
              </button>
            );
          }

          return (
            <div
              key={item.id}
              role="img"
              aria-label={item.image.alt}
              data-reveal="gallery"
              style={revealIndex(index)}
              className={cn(
                "relative flex min-w-0 flex-col items-center justify-center gap-2 overflow-hidden rounded-image border border-border/80 bg-secondary/75 p-3 text-center",
                MOBILE_PLACEMENT_CLASSES[index]
              )}
            >
              <span
                aria-hidden="true"
                className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-background/90 text-muted-foreground"
              >
                <ImageIcon className="size-4" strokeWidth={1.6} />
              </span>
              <p className="type-label text-muted-foreground/85">
                {item.visualNote ?? "Photography Pending"}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex min-w-0 flex-col items-start gap-4 lg:hidden">
        <p className="type-meta text-muted-foreground">
          {visualDisclosure}
        </p>
        <Button
          type="button"
          variant="default"
          data-reveal=""
          style={revealIndex(mobileFeaturedItems.length)}
          onClick={() => openLightbox(0)}
          disabled={availableItems.length === 0}
          className="w-full sm:w-auto"
        >
          {actionLabel}
          <ArrowRight aria-hidden data-icon="inline-end" />
        </Button>
      </div>

      {/* Existing 4-column, 3-row desktop Bento Grid. */}
      <div className="mt-10 hidden grid-cols-4 grid-rows-[repeat(3,214px)] gap-5 [--motion-stagger:90ms] lg:grid">
        {items.map((item, index) => {
          const availableIdx = availableIndexById.get(item.id);
          const placementClass = PLACEMENT_CLASSES[item.placement];

          if (availableIdx !== undefined && item.image.src) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openLightbox(availableIdx)}
                aria-label={`View gallery image: ${item.caption}`}
                aria-haspopup="dialog"
                aria-controls="gallery-lightbox"
                aria-expanded={activeIndex === availableIdx}
                data-image-reveal=""
                style={revealIndex(index)}
                className={cn(
                  "interaction-image-group group relative block w-full overflow-hidden rounded-card bg-secondary text-left after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border-2 after:border-transparent after:transition-colors after:duration-(--duration-base) after:ease-(--ease-standard) hover:after:border-electric active:after:bg-electric-subtle aria-expanded:after:border-electric",
                  placementClass
                )}
              >
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  loading="lazy"
                  sizes={getImageSizes(item.placement)}
                  className="interaction-image-zoom object-cover object-center"
                />
                <span
                  aria-hidden="true"
                  className="interaction-expand-icon pointer-events-none absolute right-3 bottom-3 z-10 inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-background/90 text-foreground shadow-xs"
                >
                  <Maximize2 className="size-3.5" strokeWidth={1.75} />
                </span>
                {item.isIllustrative ? (
                  <Badge
                    variant="outline"
                    className="pointer-events-none absolute top-3 left-3 border-primary-foreground/25 bg-foreground/75 text-primary-foreground/95 backdrop-blur-xs"
                  >
                    {item.visualNote ?? "Illustrative"}
                  </Badge>
                ) : null}
              </button>
            );
          }

          return (
            <div
              key={item.id}
              role="img"
              aria-label={item.image.alt}
              data-reveal="gallery"
              style={revealIndex(index)}
              className={cn(
                "relative flex w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-card border border-border/80 bg-secondary/75 p-4 text-center",
                placementClass
              )}
            >
              <span
                aria-hidden="true"
                className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-background/90 text-muted-foreground"
              >
                <ImageIcon className="size-4" strokeWidth={1.6} />
              </span>
              <p className="type-label text-muted-foreground/85">
                {item.visualNote ?? "Photography Pending"}
              </p>
            </div>
          );
        })}
      </div>

      {/* Accessible fullscreen lightbox using native <dialog> top layer */}
      <dialog
        id="gallery-lightbox"
        ref={dialogRef}
        closedby="any"
        aria-label="Gallery image viewer"
        onClose={() => setActiveIndex(null)}
        onKeyDown={handleKeyDown}
        className="m-0 h-dvh max-h-none w-dvw max-w-none bg-transparent p-4 text-primary-foreground backdrop:bg-foreground/92 backdrop:backdrop-blur-xs open:flex open:items-center open:justify-center sm:p-6"
      >
        {currentItem && activeIndex !== null ? (
          <div
            ref={stageRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative flex h-full w-full max-w-6xl flex-col items-center justify-between gap-4 py-2"
          >
            {/* Top bar: counter, illustrative marker, close */}
            <div className="flex w-full items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="type-meta rounded-badge border border-primary-foreground/20 bg-foreground/75 px-3 py-1.5 text-primary-foreground">
                  {activeIndex + 1} / {availableItems.length}
                </span>
                {currentItem.isIllustrative ? (
                  <Badge
                    variant="outline"
                    className="border-primary-foreground/25 bg-foreground/75 text-primary-foreground"
                  >
                    {currentItem.visualNote ?? "Illustrative Visual"}
                  </Badge>
                ) : null}
              </div>

              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={closeLightbox}
                aria-label={closeLabel}
                autoFocus
                className="border border-border/20 bg-background text-foreground hover:bg-secondary"
              >
                <X className="size-5" />
              </Button>
            </div>

            {/* Image viewport + prev/next controls */}
            <div className="relative flex min-h-0 w-full flex-1 items-center justify-center gap-3 sm:gap-5">
              {hasMultiple ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={showPrev}
                  aria-label={previousLabel}
                  className="hidden shrink-0 border border-border/20 bg-background text-foreground hover:bg-secondary sm:inline-flex"
                >
                  <ChevronLeft className="size-5" />
                </Button>
              ) : null}

              <div className="relative flex max-h-full max-w-full items-center justify-center overflow-hidden rounded-image">
                <Image
                  src={currentItem.image.src}
                  alt={currentItem.image.alt}
                  width={currentItem.image.width}
                  height={currentItem.image.height}
                  sizes="(min-width: 1280px) 1040px, 95vw"
                  priority
                  className="max-h-[72dvh] w-auto max-w-full rounded-image object-contain"
                />
              </div>

              {hasMultiple ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={showNext}
                  aria-label={nextLabel}
                  className="hidden shrink-0 border border-border/20 bg-background text-foreground hover:bg-secondary sm:inline-flex"
                >
                  <ChevronRight className="size-5" />
                </Button>
              ) : null}
            </div>

            {/* Bottom bar: caption + mobile prev/next */}
            <div className="flex w-full flex-col items-center gap-3">
              <p className="type-small max-w-2xl text-center text-primary-foreground/90">
                {currentItem.caption}
              </p>

              {hasMultiple ? (
                <div className="flex items-center gap-3 sm:hidden">
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    onClick={showPrev}
                    aria-label={previousLabel}
                    className="bg-background text-foreground hover:bg-secondary"
                  >
                    <ChevronLeft className="size-5" />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    onClick={showNext}
                    aria-label={nextLabel}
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
    </>
  );
}
