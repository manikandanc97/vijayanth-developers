import type { GoogleReviewItem } from "@/types/content";

/**
 * Development-only demonstration review cards for layout preview.
 * Never included in production builds; must be replaced by verified
 * server-side Google Reviews API data before public display.
 */
export const DEMO_PREVIEW_REVIEWS: GoogleReviewItem[] = [
  {
    id: "demo-review-1",
    googleReviewId: "demo-google-review-01",
    reviewerName: "Reviewer Placeholder 01",
    rating: 5,
    reviewText:
      "Placeholder review preview. Verified customer feedback from Vijayanth Developers' Google Business Profile will appear here once connected.",
    publishedAt: "Verified date pending sync",
    verified: false,
  },
  {
    id: "demo-review-2",
    googleReviewId: "demo-google-review-02",
    reviewerName: "Reviewer Placeholder 02",
    rating: 5,
    reviewText:
      "Placeholder review preview. Verified customer feedback from Vijayanth Developers' Google Business Profile will appear here once connected.",
    publishedAt: "Verified date pending sync",
    verified: false,
  },
  {
    id: "demo-review-3",
    googleReviewId: "demo-google-review-03",
    reviewerName: "Reviewer Placeholder 03",
    rating: 5,
    reviewText:
      "Placeholder review preview. Verified customer feedback from Vijayanth Developers' Google Business Profile will appear here once connected.",
    publishedAt: "Verified date pending sync",
    verified: false,
  },
];
