import type { CSSProperties } from "react"

/*
 * Shared motion helpers. Timing tokens live in `src/app/globals.css` → "Motion system";
 * these helpers only wire elements to them.
 */

/** Values for the `data-reveal` attribute. "" = fade + tokenized rise. */
export type RevealVariant =
  | ""
  | "left"
  | "right"
  | "stat"
  | "subtle"
  | "coverflow"
  | "project-deck"
  | "gallery"
  | "review"
  | "contact"
  | "footer"
  | "line-x"
  | "line-y"

/**
 * Shared viewport policy for every scroll-triggered entrance.
 *
 * Dense observer thresholds let each target choose an adaptive activation point
 * without creating an observer per element. The preferred range is 15-25%; the
 * calculation only drops below it when a target is too tall to ever reach 15%.
 */
export const VIEWPORT_MOTION = {
  rootMargin: "0px 0px -10% 0px",
  compactThreshold: 0.25,
  defaultThreshold: 0.2,
  tallThreshold: 0.15,
  reachableThresholdRatio: 0.8,
  observerThresholds: Array.from({ length: 26 }, (_, index) => index / 100),
} as const

export function getRevealVisibilityThreshold(
  targetHeight: number,
  viewportHeight: number
) {
  if (targetHeight <= 0 || viewportHeight <= 0) {
    return VIEWPORT_MOTION.tallThreshold
  }

  const heightRatio = targetHeight / viewportHeight
  const preferredThreshold =
    heightRatio <= 0.5
      ? VIEWPORT_MOTION.compactThreshold
      : heightRatio <= 1
        ? VIEWPORT_MOTION.defaultThreshold
        : VIEWPORT_MOTION.tallThreshold
  const maximumReachableRatio = Math.min(1, viewportHeight / targetHeight)

  return Math.min(
    preferredThreshold,
    maximumReachableRatio * VIEWPORT_MOTION.reachableThresholdRatio
  )
}

/** Position in a staggered group (delay = index × --motion-stagger). */
export function revealIndex(index: number): CSSProperties {
  return { "--reveal-index": index } as CSSProperties
}

/** Spread onto an element to reveal it once when it scrolls into view. */
export function reveal(variant: RevealVariant = "", index?: number) {
  return {
    "data-reveal": variant,
    ...(index ? { style: revealIndex(index) } : {}),
  }
}
