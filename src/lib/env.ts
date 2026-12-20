import "server-only";

/*
 * Server environment flags, read in one place. Never import this module from a Client Component
 * (the `server-only` import fails the build if that happens). Only `NEXT_PUBLIC_*` variables may
 * ever reach the browser, and none are used today.
 */

/**
 * Whether sample (demo) review cards may be shown while no verified reviews exist.
 * On by default in every environment, production included; set `REVIEWS_CLIENT_DEMO=false`
 * to hide the section until real reviews arrive.
 */
export function isReviewsClientDemoEnabled(): boolean {
  return process.env.REVIEWS_CLIENT_DEMO !== "false";
}
