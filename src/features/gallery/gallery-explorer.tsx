"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GalleryPageContent, PublicGalleryItem } from "@/types/content";

const INITIAL_BATCH_SIZE = 10;
const LOAD_MORE_STEP = 10;

interface MasonryCardProps {
  item: PublicGalleryItem;
  isActive: boolean;
  onOpen: () => void;
}

function MasonryCard({ item, isActive, onOpen }: MasonryCardProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  const handleImgRef = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete && node.naturalWidth > 0) {
      setIsLoaded(true);
    }
  }, []);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`View image: ${item.caption}`}
      aria-haspopup="dialog"
      aria-controls="gallery-page-lightbox"
      aria-expanded={isActive}
      className="group relative mb-5 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-[#EEE5D3] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A2BE0]"
    >
      <Image
        ref={handleImgRef}
        src={item.image.src}
        alt={item.image.alt}
        width={item.image.width}
        height={item.image.height}
        loading="lazy"
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        onLoad={() => setIsLoaded(true)}
        className={cn(
          "h-auto w-full object-cover transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.03] group-focus-visible:scale-[1.03]",
          isLoaded ? "opacity-100" : "opacity-0"
        )}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#16261C]/85 via-[#16261C]/35 to-transparent px-4 pt-12 pb-4 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <p className="type-small font-medium text-[#FAF6EE]">{item.caption}</p>
      </div>
    </button>
  );
}

export function GalleryExplorer({ content }: { content: GalleryPageContent }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH_SIZE);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const items = useMemo(
    () => content.items.filter((item) => Boolean(item.image.src)),
    [content.items]
  );

  const visibleItems = useMemo(
    () => items.slice(0, visibleCount),
    [items, visibleCount]
  );

  const hasMore = visibleCount < items.length;
  const currentItem =
    activeIndex !== null ? items[activeIndex] ?? null : null;
  const hasMultiple = items.length > 1;

  const openLightbox = useCallback(
    (index: number) => {
      if (items.length === 0) return;
      const safeIndex = Math.max(0, Math.min(index, items.length - 1));
      setActiveIndex(safeIndex);
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) {
        dialog.showModal();
      }
    },
    [items.length]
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
      if (prev === null || items.length <= 1) return prev;
      return (prev - 1 + items.length) % items.length;
    });
  }, [items.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || items.length <= 1) return prev;
      return (prev + 1) % items.length;
    });
  }, [items.length]);

  const handleLoadMore = () => {
    setVisibleCount((prev) => Math.min(prev + LOAD_MORE_STEP, items.length));
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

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
    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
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

  return (
    <>
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {visibleItems.map((item, index) => (
          <MasonryCard
            key={item.id}
            item={item}
            isActive={activeIndex === index}
            onOpen={() => openLightbox(index)}
          />
        ))}
      </div>

      {hasMore ? (
        <div className="mt-10 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={handleLoadMore}
            className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#1F4430] px-7 py-3 text-sm font-medium text-[#FAF6EE] transition-colors duration-200 hover:bg-[#113724] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A2BE0]"
          >
            Load More
          </button>
          <p className="type-meta text-muted-foreground">
            Showing {visibleItems.length} of {items.length}
          </p>
        </div>
      ) : null}

      <dialog
        id="gallery-page-lightbox"
        ref={dialogRef}
        aria-label="Gallery image viewer"
        onClose={() => setActiveIndex(null)}
        onKeyDown={handleKeyDown}
        className="m-0 h-dvh max-h-none w-dvw max-w-none bg-[#16261C]/95 p-4 text-[#FAF6EE] backdrop-blur-md backdrop:bg-transparent open:flex open:items-center open:justify-center sm:p-6"
      >
        {currentItem && activeIndex !== null ? (
          <div
            ref={stageRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative flex h-full w-full max-w-6xl flex-col items-center justify-between gap-4 py-2"
          >
            <div className="flex w-full items-center justify-between gap-4">
              <span className="type-meta rounded-full border border-[#FAF6EE]/20 bg-[#16261C]/70 px-3.5 py-1.5 text-[#FAF6EE]/90">
                {activeIndex + 1} / {items.length}
              </span>

              <button
                type="button"
                onClick={closeLightbox}
                aria-label={content.closeLabel}
                autoFocus
                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#FAF6EE]/25 bg-[#1F4430]/80 text-[#FAF6EE] transition-colors hover:bg-[#1F4430] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A2BE0]"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex min-h-0 w-full flex-1 items-center justify-center gap-3 sm:gap-5">
              {hasMultiple ? (
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label={content.previousLabel}
                  className="hidden size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#FAF6EE]/25 bg-[#1F4430]/80 text-[#FAF6EE] transition-colors hover:bg-[#1F4430] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A2BE0] sm:inline-flex"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
              ) : null}

              <div className="relative flex max-h-full max-w-full items-center justify-center overflow-hidden rounded-2xl">
                <Image
                  src={currentItem.image.src}
                  alt={currentItem.image.alt}
                  width={currentItem.image.width}
                  height={currentItem.image.height}
                  sizes="(min-width: 1280px) 1040px, 95vw"
                  priority
                  className="max-h-[75dvh] w-auto max-w-full rounded-2xl object-contain"
                />
              </div>

              {hasMultiple ? (
                <button
                  type="button"
                  onClick={showNext}
                  aria-label={content.nextLabel}
                  className="hidden size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#FAF6EE]/25 bg-[#1F4430]/80 text-[#FAF6EE] transition-colors hover:bg-[#1F4430] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A2BE0] sm:inline-flex"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="flex w-full flex-col items-center gap-3">
              <p className="type-small max-w-2xl text-center text-[#FAF6EE]/90">
                {currentItem.caption}
              </p>

              {hasMultiple ? (
                <div className="flex items-center gap-3 sm:hidden">
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label={content.previousLabel}
                    className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#FAF6EE]/25 bg-[#1F4430]/80 text-[#FAF6EE] transition-colors hover:bg-[#1F4430] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A2BE0]"
                  >
                    <ChevronLeft className="size-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label={content.nextLabel}
                    className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#FAF6EE]/25 bg-[#1F4430]/80 text-[#FAF6EE] transition-colors hover:bg-[#1F4430] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A2BE0]"
                  >
                    <ChevronRight className="size-5" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
