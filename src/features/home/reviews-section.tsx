import {
  GoogleLogoIcon,
  GoogleStarRating,
  ReviewsCarousel,
} from "@/features/home/reviews-carousel";
import type { ReviewsSection as ReviewsContent } from "@/types/content";
import { revealIndex } from "@/lib/motion";
import { isReviewsClientDemoEnabled } from "@/lib/env";
import { isValidGoogleBusinessProfileUrl } from "@/lib/validation/urls";

export function ReviewsSection({
  content,
}: {
  content: ReviewsContent;
  placeholderLabel?: string;
}) {
  const isDemoPreview =
    Boolean(content.isDemoPreview) && isReviewsClientDemoEnabled();
  const visibleItems = isDemoPreview
    ? content.items
    : content.items.filter((item) => item.verified);

  // Hide the public review section until verified review data is available.
  if (visibleItems.length === 0) {
    return null;
  }

  const hasVerifiedSummary =
    content.summary.verified &&
    content.summary.overallRating !== null &&
    content.summary.totalReviewCount !== null;

  const verifiedSourceUrl =
    content.summary.verified &&
    isValidGoogleBusinessProfileUrl(content.summary.sourceUrl)
      ? content.summary.sourceUrl
      : undefined;

  return (
    <section
      id={content.anchorId}
      aria-labelledby={`${content.anchorId}-heading`}
      className="scroll-mt-24 bg-secondary py-section"
    >
      <div className="page-container">
        <div className="mx-auto w-full max-w-[1152px]">
          {/* Two-column header: eyebrow/heading/lead on left, Google Rating Summary card on right */}
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div data-reveal="left" className="flex max-w-xl flex-col gap-3">
              <p className="type-label text-muted-foreground">
                {content.eyebrow}
              </p>
              <h2 id={`${content.anchorId}-heading`} className="type-h1">
                {content.heading}
              </h2>
              {content.lead ? (
                <p className="type-body text-muted-foreground">{content.lead}</p>
              ) : null}
            </div>

            {/* Compact Google Rating Summary card */}
            <div
              data-reveal="right"
              style={revealIndex(1)}
              className="flex items-center gap-3.5 rounded-card border border-border bg-surface-raised px-5 py-3.5 shadow-xs"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border/70 bg-secondary/70"
              >
                <GoogleLogoIcon className="size-5" />
              </span>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-sans text-sm font-semibold text-foreground">
                    Google Reviews
                  </span>
                  <GoogleStarRating
                    rating={
                      hasVerifiedSummary ? content.summary.overallRating : null
                    }
                    size="sm"
                  />
                </div>
                <p className="type-small mt-0.5 text-muted-foreground tabular-nums">
                  {hasVerifiedSummary
                    ? `${content.summary.overallRating?.toFixed(1)} / 5.0 · ${content.summary.totalReviewCount} Google Reviews`
                    : "Verified reviews coming soon"}
                </p>
              </div>
            </div>
          </div>

          <ReviewsCarousel
            items={visibleItems}
            actionLabel={content.action.label}
            verifiedSourceUrl={verifiedSourceUrl}
          />
        </div>
      </div>
    </section>
  );
}
