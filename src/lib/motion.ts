import type { CSSProperties } from "react"

/*
 * Shared motion helpers. Timing tokens live in `src/app/globals.css` → "Motion system";
 * these helpers only wire elements to them.
 */

/** Values for the `data-reveal` attribute. "" = fade + 16px rise. */
export type RevealVariant = "" | "media" | "line-x" | "line-y"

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

/** How long the head script waits for <RevealObserver /> before un-hiding everything. */
export const REVEAL_FAILSAFE_MS = 4000

/*
 * Runs in <head> before first paint. Arms the hidden state only when motion is allowed and
 * IntersectionObserver exists; disarms again if the observer has not started in time
 * (e.g. JS failed to hydrate), so content can never stay invisible.
 */
export const MOTION_BOOT_SCRIPT = `(function(){try{var d=document.documentElement;if(!("IntersectionObserver" in window)||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.classList.add("motion-armed");setTimeout(function(){if(!d.hasAttribute("data-motion-ready"))d.classList.remove("motion-armed")},${REVEAL_FAILSAFE_MS})}catch(e){}})();`
