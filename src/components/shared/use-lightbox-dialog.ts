import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";

/**
 * Shared behaviour for native `<dialog>` image lightboxes (home gallery, gallery page, project
 * gallery): open/close, wrap-around prev/next, arrow keys + Escape, horizontal swipe, and a
 * click-outside fallback for browsers without `<dialog closedby="any">`. Markup stays with each
 * component so every lightbox keeps its own approved styling.
 */
export function useLightboxDialog(count: number) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const openLightbox = useCallback(
    (index: number) => {
      if (count === 0) return;
      setActiveIndex(Math.max(0, Math.min(index, count - 1)));
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) dialog.showModal();
    },
    [count]
  );

  const closeLightbox = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    setActiveIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === null || count <= 1 ? prev : (prev - 1 + count) % count));
  }, [count]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null || count <= 1 ? prev : (prev + 1) % count));
  }, [count]);

  // Progressive-enhancement fallback for browsers without native `closedby="any"`.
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
      if (!insideStage && event.target === dialog) dialog.close();
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    return () => dialog.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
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

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    const touch = event.changedTouches[0];
    if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) showPrev();
      else showNext();
    }
  };

  /** Pass to the dialog's `onClose` so native dismissal (Escape, backdrop) resets state. */
  const handleClose = useCallback(() => setActiveIndex(null), []);

  return {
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
  };
}
