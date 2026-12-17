"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TextLink } from "@/components/ui/text-link";
import { cn } from "@/lib/utils";
import type { ServiceItem } from "@/types/content";

interface ExpertiseCoverflowCarouselProps {
  services: ServiceItem[];
  defaultServiceId?: string;
}

const DRAG_THRESHOLD_PX = 55;
const CLICK_SUPPRESS_PX = 8;

/**
 * 3D Coverflow carousel for the Our Expertise section.
 * Supports pointer drag/swipe, arrow buttons, pagination dots,
 * clickable side cards, keyboard navigation, and prefers-reduced-motion.
 */
export function ExpertiseCoverflowCarousel({
  services,
  defaultServiceId = "residential-construction",
}: ExpertiseCoverflowCarouselProps) {
  const total = services.length;
  const initialIndex = React.useMemo(() => {
    const idx = services.findIndex((s) => s.id === defaultServiceId);
    return idx >= 0 ? idx : 0;
  }, [services, defaultServiceId]);

  const [activeIndex, setActiveIndex] = React.useState(initialIndex);
  const [isMobile, setIsMobile] = React.useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [dragX, setDragX] = React.useState(0);
  const [shouldAnimate, setShouldAnimate] = React.useState(false);

  const stageRef = React.useRef<HTMLDivElement>(null);
  const pointerIdRef = React.useRef<number | null>(null);
  const startXRef = React.useRef(0);
  const dragXRef = React.useRef(0);
  const suppressClickRef = React.useRef(false);

  React.useEffect(() => {
    const updateViewport = () => {
      setIsMobile(window.innerWidth < 640);
      setShouldAnimate(false);
    };
    updateViewport();
    window.addEventListener("resize", updateViewport);

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setPrefersReducedMotion(mediaQuery.matches);
    updateMotion();
    mediaQuery.addEventListener("change", updateMotion);

    return () => {
      window.removeEventListener("resize", updateViewport);
      mediaQuery.removeEventListener("change", updateMotion);
    };
  }, []);

  const goTo = React.useCallback(
    (nextIndex: number) => {
      if (total === 0) return;
      dragXRef.current = 0;
      setDragX(0);
      setShouldAnimate(true);
      setActiveIndex(((nextIndex % total) + total) % total);
    },
    [total]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(activeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(activeIndex - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(total - 1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement | null)?.closest("[data-expertise-link]")) {
      return;
    }

    pointerIdRef.current = e.pointerId;
    startXRef.current = e.clientX;
    dragXRef.current = 0;
    suppressClickRef.current = false;
    setIsDragging(true);
    setDragX(0);
    setShouldAnimate(false);

    if (stageRef.current?.setPointerCapture) {
      try {
        stageRef.current.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported in this context.
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || e.pointerId !== pointerIdRef.current) return;
    const delta = e.clientX - startXRef.current;
    if (Math.abs(delta) > CLICK_SUPPRESS_PX) {
      suppressClickRef.current = true;
    }
    dragXRef.current = delta;
    setDragX(delta);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || e.pointerId !== pointerIdRef.current) return;

    const moved = dragXRef.current;
    pointerIdRef.current = null;
    dragXRef.current = 0;
    setIsDragging(false);
    setDragX(0);

    if (moved < -DRAG_THRESHOLD_PX) {
      goTo(activeIndex + 1);
    } else if (moved > DRAG_THRESHOLD_PX) {
      goTo(activeIndex - 1);
    } else {
      setShouldAnimate(true);
    }
  };

  if (total === 0) return null;

  const sideShift = isMobile ? 42 : 56;
  const dragBias = isDragging
    ? Math.max(-0.35, Math.min(0.35, dragX / 260))
    : 0;

  return (
    <div
      className="flex w-full min-w-0 flex-col items-center gap-6"
      role="region"
      aria-roledescription="carousel"
      aria-label="Our Expertise service categories"
    >
      {/* 3D Coverflow Stage */}
      <div
        ref={stageRef}
        id="expertise-coverflow"
        tabIndex={0}
        aria-label="Swipe, drag, or use arrow keys to browse service categories"
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="relative flex h-[450px] w-full cursor-grab select-none items-center justify-center overflow-hidden rounded-card touch-pan-y focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring active:cursor-grabbing sm:h-[460px]"
        style={{ perspective: "1200px" }}
      >
        {services.map((service, idx) => {
          let rel = (idx - activeIndex + total) % total;
          if (rel > total / 2) rel -= total;

          const pos = rel + dragBias;
          const isActive = rel === 0;
          const isCenter = isActive && !isDragging;
          const translateX = pos * sideShift;
          const translateZ = -Math.abs(pos) * 90;
          const scale = 1 - Math.abs(pos) * 0.16;
          const rotateY = -pos * 18;
          const opacity = Math.max(0.45, Math.min(1, 1 - Math.abs(pos) * 0.35));

          const transition =
            shouldAnimate && !prefersReducedMotion
              ? "transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease, box-shadow 420ms ease"
              : "none";

          return (
            <article
              key={service.id}
              data-expertise-card={idx}
              aria-hidden={!isActive}
              onClick={(e) => {
                if (suppressClickRef.current) {
                  e.preventDefault();
                  return;
                }
                if (!isActive) {
                  e.preventDefault();
                  goTo(idx);
                }
              }}
              className={cn(
                "absolute flex h-[430px] w-[280px] flex-col overflow-hidden rounded-card border border-border bg-background will-change-transform sm:w-[360px] lg:w-[380px]",
                isCenter && "shadow-[0_18px_40px_-14px_rgba(22,38,28,0.14)]"
              )}
              style={{
                zIndex: isActive ? 30 : 20,
                opacity,
                transform: `translate3d(${translateX.toFixed(2)}%, 0, ${translateZ.toFixed(1)}px) scale(${scale.toFixed(3)}) rotateY(${rotateY.toFixed(2)}deg)`,
                transition,
                cursor: isActive ? "grab" : "pointer",
              }}
            >
              <div className="relative h-[185px] w-full shrink-0 overflow-hidden bg-primary sm:h-[210px]">
                <Image
                  src={service.image.src}
                  alt={service.image.alt}
                  fill
                  loading="lazy"
                  sizes="(min-width: 1024px) 380px, (min-width: 640px) 360px, 280px"
                  draggable={false}
                  className="pointer-events-none object-cover object-center"
                />
                {service.visualNote ? (
                  <Badge
                    variant="outline"
                    className="absolute top-2 left-2 origin-top-left scale-90 border-transparent bg-foreground/80 px-2 py-0.5 text-primary-foreground backdrop-blur-xs"
                  >
                    {service.visualNote}
                  </Badge>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col justify-between gap-2 p-6">
                <div className="flex flex-col items-start gap-1">
                  {service.status ? (
                    <Badge
                      variant="secondary"
                      className="px-2 py-1 text-primary"
                    >
                      {service.status}
                    </Badge>
                  ) : null}
                  <h3 className="font-heading text-[1.625rem] font-medium leading-[1.21] tracking-[-0.01em] text-foreground sm:text-[1.75rem]">
                    {service.title}
                  </h3>
                  <p className="font-sans text-[0.9375rem] leading-[1.6] text-muted-foreground text-pretty">
                    {service.description}
                  </p>
                </div>

                <TextLink
                  href={service.action.href}
                  withArrow
                  data-expertise-link=""
                  tabIndex={isActive ? undefined : -1}
                  className="self-start font-sans text-sm font-semibold text-primary hover:text-link-hover"
                >
                  {service.action.label}
                </TextLink>
              </div>
            </article>
          );
        })}
      </div>

      {/* Carousel Controls: Previous Arrow, Pagination Dots, Next Arrow */}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          id="expertise-prev"
          onClick={() => goTo(activeIndex - 1)}
          aria-label="Previous service"
          className="inline-flex size-[44px] cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors duration-(--duration-fast) ease-(--ease-standard) hover:border-primary hover:bg-primary hover:text-primary-foreground active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ChevronLeft
            className="size-[18px] shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </button>

        <div
          className="flex items-center gap-1"
          role="tablist"
          aria-label="Select service"
        >
          {services.map((service, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={service.id}
                type="button"
                data-expertise-dot={idx}
                role="tab"
                aria-selected={active}
                aria-label={service.title}
                onClick={() => goTo(idx)}
                className="inline-flex cursor-pointer items-center justify-center rounded-full p-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span
                  data-dot-pill=""
                  className={cn(
                    "block h-2 rounded-full transition-all duration-(--duration-fast)",
                    active ? "w-6 bg-primary" : "w-2 bg-border"
                  )}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          id="expertise-next"
          onClick={() => goTo(activeIndex + 1)}
          aria-label="Next service"
          className="inline-flex size-[44px] cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors duration-(--duration-fast) ease-(--ease-standard) hover:border-primary hover:bg-primary hover:text-primary-foreground active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ChevronRight
            className="size-[18px] shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
}
