"use client"

import { useEffect } from "react"

/*
 * The only client code behind scroll reveals: one IntersectionObserver for the page.
 * Each `[data-reveal]` element gets `data-revealed` the first time it enters the
 * viewport and is then unobserved (animations run once). Render it once per page, as
 * the last element of that page, so it never touches DOM React has not hydrated yet.
 * Renders nothing.
 */
export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement
    root.setAttribute("data-motion-ready", "")
    if (!root.classList.contains("motion-armed")) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute("data-revealed", "")
          observer.unobserve(entry.target)
        }
      },
      // A small visible fraction, not a shrunken root: elements at the very end of the
      // page (footer bar) can never cross a negative bottom margin, while 0.08 still
      // triggers tall sections promptly on entry.
      { threshold: 0.08 }
    )

    document
      .querySelectorAll("[data-reveal]:not([data-revealed])")
      .forEach((element) => observer.observe(element))

    return () => observer.disconnect()
  }, [])

  return null
}
