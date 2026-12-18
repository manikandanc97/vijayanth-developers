"use client"

import { useEffect } from "react"
import {
  getRevealVisibilityThreshold,
  VIEWPORT_MOTION,
} from "@/lib/motion"

/*
 * The only client code behind scroll reveals: one IntersectionObserver for the page.
 * Text/card targets use `[data-reveal]`; visible-by-default image targets use
 * `[data-image-reveal]`. Each receives its corresponding revealed attribute once on
 * viewport entry and is then unobserved. Render this once per page, after the content.
 */
export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const imageRevealTargets = Array.from(
      document.querySelectorAll<HTMLElement>("[data-image-reveal]")
    )

    const restoreImageVisibility = () => {
      imageRevealTargets.forEach((container) => {
        const elements = new Set<HTMLElement>([container])
        container.querySelectorAll<HTMLElement>("img").forEach((image) => {
          elements.add(image)
          let ancestor = image.parentElement
          while (ancestor && ancestor !== container) {
            elements.add(ancestor)
            ancestor = ancestor.parentElement
          }
        })
        elements.forEach((element) => {
          element.style.removeProperty("opacity")
          element.style.removeProperty("visibility")
          element.style.removeProperty("clip-path")
        })
      })
    }

    // Clear stale concealment left by older reveal implementations before any
    // capability checks. Next/Image positioning and sizing styles are untouched.
    restoreImageVisibility()

    if (!("IntersectionObserver" in window) || reducedMotion.matches) {
      imageRevealTargets.forEach((target) =>
        target.setAttribute("data-image-revealed", "")
      )
      root.setAttribute("data-motion-ready", "")
      return () => {
        root.removeAttribute("data-motion-ready")
        restoreImageVisibility()
      }
    }

    const animationFrames = new Set<number>()
    const counterDuration =
      Number.parseFloat(
        getComputedStyle(root).getPropertyValue("--duration-count")
      ) || 850

    const animateCounters = (container: Element) => {
      container.querySelectorAll<HTMLElement>("[data-count-to]").forEach((counter) => {
        if (counter.hasAttribute("data-counted")) return

        const target = Number(counter.dataset.countTo)
        if (!Number.isFinite(target)) return

        const padLength = Number(counter.dataset.countPad ?? "0")
        const finalValue = String(Math.round(target)).padStart(padLength, "0")
        const startedAt = performance.now()
        counter.setAttribute("data-counted", "")

        const tick = (now: number) => {
          const progress = Math.min(1, (now - startedAt) / counterDuration)
          const eased = 1 - Math.pow(1 - progress, 4)
          counter.textContent = String(Math.round(target * eased)).padStart(
            padLength,
            "0"
          )

          if (progress < 1) {
            const frame = requestAnimationFrame(tick)
            animationFrames.add(frame)
          } else {
            counter.textContent = finalValue
          }
        }

        const frame = requestAnimationFrame(tick)
        animationFrames.add(frame)
      })
    }

    const revealTarget = (target: Element) => {
      if (target.hasAttribute("data-reveal")) {
        target.setAttribute("data-revealed", "")
        animateCounters(target)
      }
      if (target.hasAttribute("data-image-reveal")) {
        target.setAttribute("data-image-revealed", "")
      }
    }

    const meetsVisibilityThreshold = (
      target: Element,
      intersectionRatio: number,
      rootHeight: number
    ) =>
      intersectionRatio >=
      getRevealVisibilityThreshold(
        target.getBoundingClientRect().height,
        rootHeight
      )

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const rootHeight = entry.rootBounds?.height ?? window.innerHeight * 0.9
          if (!meetsVisibilityThreshold(entry.target, entry.intersectionRatio, rootHeight)) {
            continue
          }

          revealTarget(entry.target)
          observer.unobserve(entry.target)
        }
      },
      {
        rootMargin: VIEWPORT_MOTION.rootMargin,
        threshold: VIEWPORT_MOTION.observerThresholds,
      }
    )

    const revealTargets = Array.from(
      document.querySelectorAll<HTMLElement>(
        "[data-reveal]:not([data-revealed]), [data-image-reveal]:not([data-image-revealed])"
      )
    )

    const checkVisibleTargets = () => {
      const activationHeight = window.innerHeight * 0.9

      for (const target of revealTargets) {
        if (
          target.hasAttribute("data-revealed") ||
          target.hasAttribute("data-image-revealed")
        ) {
          continue
        }

        const rect = target.getBoundingClientRect()
        const visibleHeight = Math.max(
          0,
          Math.min(rect.bottom, activationHeight) - Math.max(rect.top, 0)
        )
        const intersectionRatio = rect.height > 0 ? visibleHeight / rect.height : 0

        if (meetsVisibilityThreshold(target, intersectionRatio, activationHeight)) {
          revealTarget(target)
          observer.unobserve(target)
        }
      }
    }

    revealTargets.forEach((element) => observer.observe(element))

    // Resolve the browser's current viewport before concealment is armed. This
    // prevents a pending-frame flash on refresh, history restoration, and anchors.
    checkVisibleTargets()

    let visibilityCheckFrame = 0
    const requestVisibilityCheck = () => {
      if (visibilityCheckFrame) return
      visibilityCheckFrame = requestAnimationFrame(() => {
        visibilityCheckFrame = 0
        checkVisibleTargets()
      })
    }

    window.addEventListener("resize", requestVisibilityCheck, { passive: true })
    window.addEventListener("pageshow", requestVisibilityCheck)
    window.addEventListener("hashchange", requestVisibilityCheck)

    const parallaxElements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-parallax]")
    )
    const parallaxMedia = window.matchMedia(
      "(min-width: 64rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    )
    let parallaxFrame = 0
    let parallaxListening = false

    const updateParallax = () => {
      parallaxFrame = 0
      const viewportHeight = window.innerHeight

      for (const element of parallaxElements) {
        const rect = element.getBoundingClientRect()
        const centerOffset =
          (rect.top + rect.height / 2 - viewportHeight / 2) / viewportHeight
        const offset = Math.max(-10, Math.min(10, centerOffset * -12))
        element.style.setProperty("--parallax-y", `${offset.toFixed(2)}px`)
      }
    }

    const requestParallax = () => {
      if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateParallax)
    }

    const syncParallax = () => {
      if (parallaxMedia.matches && parallaxElements.length > 0) {
        if (!parallaxListening) {
          window.addEventListener("scroll", requestParallax, { passive: true })
          window.addEventListener("resize", requestParallax, { passive: true })
          parallaxListening = true
        }
        requestParallax()
        return
      }

      if (parallaxListening) {
        window.removeEventListener("scroll", requestParallax)
        window.removeEventListener("resize", requestParallax)
        parallaxListening = false
      }
      parallaxElements.forEach((element) =>
        element.style.removeProperty("--parallax-y")
      )
    }

    parallaxMedia.addEventListener("change", syncParallax)
    syncParallax()

    // Progressive enhancement: only introduce concealed entrance states after every
    // observer, target, media query, and optional parallax listener initializes.
    root.classList.add("motion-armed")
    root.setAttribute("data-motion-ready", "")

    return () => {
      // Removing the armed class is the visibility failsafe for interrupted
      // hydration, route changes, observer errors, and effect cleanup.
      root.classList.remove("motion-armed")
      root.removeAttribute("data-motion-ready")
      observer.disconnect()
      window.removeEventListener("resize", requestVisibilityCheck)
      window.removeEventListener("pageshow", requestVisibilityCheck)
      window.removeEventListener("hashchange", requestVisibilityCheck)
      parallaxMedia.removeEventListener("change", syncParallax)
      if (parallaxListening) {
        window.removeEventListener("scroll", requestParallax)
        window.removeEventListener("resize", requestParallax)
      }
      if (parallaxFrame) cancelAnimationFrame(parallaxFrame)
      if (visibilityCheckFrame) cancelAnimationFrame(visibilityCheckFrame)
      animationFrames.forEach((frame) => cancelAnimationFrame(frame))
      restoreImageVisibility()
      document.querySelectorAll<HTMLElement>("[data-count-to]").forEach((counter) => {
        const target = Number(counter.dataset.countTo)
        if (!Number.isFinite(target)) return
        const padLength = Number(counter.dataset.countPad ?? "0")
        counter.textContent = String(Math.round(target)).padStart(padLength, "0")
      })
    }
  }, [])

  return null
}
