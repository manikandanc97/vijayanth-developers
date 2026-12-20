"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { GoogleReviewItem } from "@/types/content";
import { revealIndex } from "@/lib/motion";

export function GoogleLogoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("size-5", className)}
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function GoogleStarRating({
  rating,
  size = "md",
}: {
  /** `null` renders unfilled, decorative stars (no rating is claimed). */
  rating: number | null;
  size?: "sm" | "md";
}) {
  const clamped =
    rating === null ? 0 : Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <div
      className="flex items-center gap-0.5"
      {...(rating === null
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": `${clamped} out of 5 stars` })}
    >
      {Array.from({ length: 5 }).map((_, index) => {
        const filled = index < clamped;
        return (
          <Star
            key={index}
            aria-hidden="true"
            className={cn(
              size === "sm" ? "size-3.5" : "size-4",
              filled
                ? "fill-[#FBBC04] text-[#FBBC04]"
                : "fill-transparent text-border-strong"
            )}
          />
        );
      })}
    </div>
  );
}

function getAvatarLabel(name: string, index: number, verified: boolean): string {
  if (!verified) {
    return String(index + 1).padStart(2, "0");
  }
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function ReviewCard({
  review,
  index,
  className,
  revealOffset,
}: {
  review: GoogleReviewItem;
  index: number;
  className?: string;
  revealOffset?: number;
}) {
  return (
    <Card
      {...(revealOffset !== undefined
        ? { "data-reveal": "review", style: revealIndex(revealOffset) }
        : {})}
      className={cn(
        "interaction-card-shadow flex flex-col justify-between p-8",
        className
      )}
    >
      <CardContent className="flex min-h-0 flex-1 flex-col p-0">
        <div className="flex items-center justify-between gap-3">
          <GoogleStarRating rating={review.rating} />
          <GoogleLogoIcon className="size-5 shrink-0" />
        </div>

        <p className="type-body mt-5 flex-1 text-muted-foreground max-md:line-clamp-6">
          {review.reviewText}
        </p>

        <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
          {review.profileImage?.src ? (
            <div className="relative size-9 shrink-0 overflow-hidden rounded-full border border-border/70 bg-secondary">
              <Image
                src={review.profileImage.src}
                alt={review.profileImage.alt}
                fill
                sizes="36px"
                className="object-cover"
              />
            </div>
          ) : (
            <span
              aria-hidden="true"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border/70 bg-secondary font-sans text-xs font-semibold text-foreground tabular-nums"
            >
              {getAvatarLabel(review.reviewerName, index, review.verified)}
            </span>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate font-sans text-sm font-semibold text-foreground">
              {review.reviewerName}
            </p>
            <p className="type-small truncate text-muted-foreground">
              {review.publishedAt}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ReviewsCarousel({
  items,
  actionLabel,
  verifiedSourceUrl,
}: {
  items: GoogleReviewItem[];
  actionLabel: string;
  verifiedSourceUrl?: string;
}) {
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const mobileIndexRef = useRef(0);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [startIndex, setStartIndex] = useState(0);
  const [hasPaged, setHasPaged] = useState(false);
  const pageSize = 3;
  const maxStart = Math.max(0, items.length - pageSize);
  const canPrev = startIndex > 0;
  const canNext = startIndex < maxStart;

  const visibleSlice = items.slice(startIndex, startIndex + pageSize);

  const scrollToMobileReview = useCallback(
    (index: number) => {
      const track = mobileTrackRef.current;
      if (!track || items.length === 0) return;

      const safeIndex = Math.max(0, Math.min(index, items.length - 1));
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      mobileIndexRef.current = safeIndex;
      setMobileIndex(safeIndex);
      track.scrollTo({
        left: safeIndex * track.clientWidth,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    },
    [items.length]
  );

  const handleMobileScroll = useCallback(
    (event: React.UIEvent<HTMLDivElement>) => {
      const track = event.currentTarget;
      if (track.clientWidth === 0) return;

      const nextIndex = Math.max(
        0,
        Math.min(
          Math.round(track.scrollLeft / track.clientWidth),
          items.length - 1
        )
      );

      if (nextIndex !== mobileIndexRef.current) {
        mobileIndexRef.current = nextIndex;
        setMobileIndex(nextIndex);
      }
    },
    [items.length]
  );

  useEffect(() => {
    const track = mobileTrackRef.current;
    if (!track || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      track.scrollTo({
        left: mobileIndexRef.current * track.clientWidth,
        behavior: "auto",
      });
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div
        ref={mobileTrackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Google reviews"
        onScroll={handleMobileScroll}
        className="mt-10 flex w-full max-w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth [scrollbar-width:none] motion-reduce:scroll-auto md:hidden [&::-webkit-scrollbar]:hidden"
      >
        {items.map((review, index) => (
          <ReviewCard
            key={review.id}
            review={review}
            index={index}
            revealOffset={0}
            className="h-[340px] w-full min-w-full shrink-0 snap-start snap-always"
          />
        ))}
      </div>

      {items.length > 1 ? (
        <div
          className="mt-4 flex items-center justify-center gap-2 md:hidden"
          aria-label="Choose review"
        >
          {items.map((review, index) => (
            <button
              key={review.id}
              type="button"
              onClick={() => scrollToMobileReview(index)}
              aria-label={`Go to review ${index + 1}`}
              aria-current={mobileIndex === index ? "true" : undefined}
              className="group inline-flex size-5 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "block h-1.5 rounded-full transition-[width,background-color] duration-base motion-reduce:transition-none",
                  mobileIndex === index
                    ? "w-4 bg-primary"
                    : "w-1.5 bg-border-strong group-hover:bg-muted-foreground"
                )}
              />
            </button>
          ))}
        </div>
      ) : null}

      <p className="sr-only md:hidden" aria-live="polite" aria-atomic="true">
        Review {mobileIndex + 1} of {items.length}
      </p>

      <div className="mt-10 hidden gap-6 md:grid md:grid-cols-2 lg:mt-12 lg:grid-cols-3">
        {visibleSlice.map((review, offset) => {
          const absoluteIndex = startIndex + offset;
          return (
            <ReviewCard
              key={review.id}
              review={review}
              index={absoluteIndex}
              revealOffset={!hasPaged ? offset : undefined}
              className="h-full min-h-[280px]"
            />
          );
        })}
      </div>

      {/* Bottom controls: circular prev/next on left, Forest Green View Google Reviews CTA on right */}
      <div data-reveal="" className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 md:hidden">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => scrollToMobileReview(mobileIndex - 1)}
            disabled={mobileIndex === 0}
            aria-label="Previous review"
            className="interaction-carousel-control border-border bg-surface-raised text-foreground"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => scrollToMobileReview(mobileIndex + 1)}
            disabled={mobileIndex >= items.length - 1}
            aria-label="Next review"
            className="interaction-carousel-control border-border bg-surface-raised text-foreground"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => {
              setHasPaged(true);
              setStartIndex((prev) => Math.max(0, prev - 1));
            }}
            disabled={!canPrev}
            aria-label="Previous reviews"
            className="interaction-carousel-control border-border bg-surface-raised text-foreground"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => {
              setHasPaged(true);
              setStartIndex((prev) => Math.min(maxStart, prev + 1));
            }}
            disabled={!canNext}
            aria-label="Next reviews"
            className="interaction-carousel-control border-border bg-surface-raised text-foreground"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>

        {verifiedSourceUrl ? (
          <a
            href={verifiedSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "default" })}
          >
            {actionLabel}
            <ArrowUpRight aria-hidden data-icon="inline-end" />
          </a>
        ) : (
          <Button
            type="button"
            variant="default"
            disabled
            aria-disabled="true"
            title="Available once Google Business Profile is connected"
          >
            {actionLabel}
            <ArrowUpRight aria-hidden data-icon="inline-end" />
          </Button>
        )}
      </div>
    </>
  );
}
