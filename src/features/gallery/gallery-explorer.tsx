"use client";

import { useCallback, useMemo, useState } from "react";
import Image from "next/image";
import { LightboxDialog, type LightboxSlide } from "@/components/shared/gallery-lightbox";
import { useLightboxDialog } from "@/components/shared/use-lightbox-dialog";
import { Button } from "@/components/ui/button";
import { revealIndex } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { GalleryPageContent, PublicGalleryItem } from "@/types/content";

const INITIAL_BATCH_SIZE = 10;
const LOAD_MORE_STEP = 10;

interface MasonryCardProps {
  item: PublicGalleryItem;
  index: number;
  isLoadedBatch: boolean;
  isActive: boolean;
  onOpen: () => void;
}

function MasonryCard({ item, index, isLoadedBatch, isActive, onOpen }: MasonryCardProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  const handleImgRef = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete && node.naturalWidth > 0) {
      setIsLoaded(true);
    }
  }, []);

  return (
    <button
      type="button"
      data-reveal="subtle"
      data-revealed={isLoadedBatch ? "" : undefined}
      style={revealIndex(index % 6)}
      onClick={onOpen}
      aria-label={`View image: ${item.caption}`}
      aria-haspopup="dialog"
      aria-controls="gallery-page-lightbox"
      aria-expanded={isActive}
      className="group relative mb-5 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-secondary text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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
        className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/85 via-foreground/35 to-transparent px-4 pt-12 pb-4 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <p className="type-small font-medium text-primary-foreground">{item.caption}</p>
      </div>
    </button>
  );
}

export function GalleryExplorer({ content }: { content: GalleryPageContent }) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH_SIZE);

  const items = useMemo(
    () => content.items.filter((item) => Boolean(item.image.src)),
    [content.items]
  );
  const lightboxSlides = useMemo<LightboxSlide[]>(
    () =>
      items.map((item) => ({
        src: item.image.src,
        alt: item.image.alt,
        width: item.image.width,
        height: item.image.height,
        caption: item.caption,
      })),
    [items]
  );
  const {
    dialogRef,
    stageRef,
    activeIndex,
    openLightbox,
    closeLightbox,
    showPrev,
    showNext,
    handleKeyDown,
    handleTouchStart,
    handleTouchEnd,
    handleClose,
  } = useLightboxDialog(items.length);

  const visibleItems = useMemo(
    () => items.slice(0, visibleCount),
    [items, visibleCount]
  );

  const hasMore = visibleCount < items.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) => Math.min(prev + LOAD_MORE_STEP, items.length));
  };

  return (
    <>
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {visibleItems.map((item, index) => (
          <MasonryCard
            key={item.id}
            item={item}
            index={index}
            isLoadedBatch={index >= INITIAL_BATCH_SIZE}
            isActive={activeIndex === index}
            onOpen={() => openLightbox(index)}
          />
        ))}
      </div>

      {hasMore ? (
        <div data-reveal="subtle" className="mt-10 flex flex-col items-center gap-3">
          <Button type="button" size="lg" onClick={handleLoadMore}>
            Load More
          </Button>
          <p className="type-meta text-muted-foreground">
            Showing {visibleItems.length} of {items.length}
          </p>
        </div>
      ) : null}

      <LightboxDialog
        id="gallery-page-lightbox"
        dialogRef={dialogRef}
        stageRef={stageRef}
        ariaLabel="Gallery image viewer"
        items={lightboxSlides}
        activeIndex={activeIndex}
        closeLabel={content.closeLabel}
        previousLabel={content.previousLabel}
        nextLabel={content.nextLabel}
        onClose={handleClose}
        onRequestClose={closeLightbox}
        onPrev={showPrev}
        onNext={showNext}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      />
    </>
  );
}
