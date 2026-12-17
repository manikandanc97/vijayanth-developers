import type { GoogleReviewItem } from "@/types/content";

/**
 * Sample review cards for layout preview and client demonstrations.
 *
 * Shown by default while no verified reviews exist; opt out with
 * `REVIEWS_CLIENT_DEMO=false` (see `isReviewsClientDemoEnabled`).
 * They carry no customer names and no ratings (`rating: null`), are marked
 * `verified: false`, and are never emitted in structured data. Verified
 * Google Reviews replace them automatically once available.
 */
export const DEMO_PREVIEW_REVIEWS: GoogleReviewItem[] = [
  {
    id: "demo-review-1",
    googleReviewId: "demo-google-review-01",
    reviewerName: "Sample review",
    rating: null,
    reviewText:
      "This is a sample review shown for demonstration. Feedback from Vijayanth Developers' clients on Google will appear in this space.",
    publishedAt: "Demo content",
    verified: false,
  },
  {
    id: "demo-review-2",
    googleReviewId: "demo-google-review-02",
    reviewerName: "Sample review",
    rating: null,
    reviewText:
      "This is a sample review shown for demonstration. Client experiences with our plotted developments will be featured here once published on Google.",
    publishedAt: "Demo content",
    verified: false,
  },
  {
    id: "demo-review-3",
    googleReviewId: "demo-google-review-03",
    reviewerName: "Sample review",
    rating: null,
    reviewText:
      "This is a sample review shown for demonstration. Reviews from our Google Business Profile will be displayed here as they become available.",
    publishedAt: "Demo content",
    verified: false,
  },
];
