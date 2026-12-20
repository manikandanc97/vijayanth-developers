"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ChevronLeft, ChevronRight, Send } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { PlaceholderTag } from "@/components/ui/placeholder-tag"
import { cn } from "@/lib/utils"
import type { HeroSection as HeroContent } from "@/types/content"
import { revealIndex } from "@/lib/motion"

const AUTOPLAY_INTERVAL_MS = 6500
const SWIPE_THRESHOLD_PX = 48

function formatSlideNumber(index: number): string {
  return String(index + 1).padStart(2, "0")
}

export function HeroCarousel({
  content,
  placeholderLabel,
}: {
  content: HeroContent
  placeholderLabel: string
}) {
  const { slides } = content
  const slideCount = slides.length

  const [activeIndex, setActiveIndex] = React.useState(0)
  const [visitedSlides, setVisitedSlides] = React.useState<Set<number>>(() => new Set([0]))
  const [isInteracting, setIsInteracting] = React.useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState("")

  const touchStartRef = React.useRef<{ x: number; y: number } | null>(null)

  React.useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches)
    updatePreference()
    mediaQuery.addEventListener("change", updatePreference)
    return () => mediaQuery.removeEventListener("change", updatePreference)
  }, [])

  const goToSlide = React.useCallback(
    (nextIndex: number, announce = true) => {
      if (slideCount === 0) return
      const normalized = ((nextIndex % slideCount) + slideCount) % slideCount
      setVisitedSlides((prev) => {
        if (prev.has(normalized)) return prev
        const next = new Set(prev)
        next.add(normalized)
        return next
      })
      setActiveIndex(normalized)
      if (announce) {
        const target = slides[normalized]
        setAnnouncement(
          `Slide ${normalized + 1} of ${slideCount}: ${target.eyebrow} — ${target.headlineLead} ${target.headlineAccent}`
        )
      }
    },
    [slideCount, slides]
  )

  const handlePrevious = React.useCallback(() => {
    goToSlide(activeIndex - 1)
  }, [activeIndex, goToSlide])

  const handleNext = React.useCallback(() => {
    goToSlide(activeIndex + 1)
  }, [activeIndex, goToSlide])

  React.useEffect(() => {
    if (slideCount <= 1 || isInteracting || prefersReducedMotion) {
      return
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % slideCount
        setVisitedSlides((visited) => {
          if (visited.has(next)) return visited
          const updated = new Set(visited)
          updated.add(next)
          return updated
        })
        return next
      })
    }, AUTOPLAY_INTERVAL_MS)

    return () => window.clearInterval(timer)
  }, [slideCount, isInteracting, prefersReducedMotion])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      handlePrevious()
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      handleNext()
    }
  }

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    if (event.touches.length !== 1) return
    const touch = event.touches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    if (!touchStartRef.current || event.changedTouches.length === 0) return
    const touch = event.changedTouches[0]
    const deltaX = touch.clientX - touchStartRef.current.x
    const deltaY = touch.clientY - touchStartRef.current.y
    touchStartRef.current = null

    if (
      Math.abs(deltaX) >= SWIPE_THRESHOLD_PX &&
      Math.abs(deltaX) > Math.abs(deltaY)
    ) {
      if (deltaX < 0) {
        handleNext()
      } else {
        handlePrevious()
      }
    }
  }

  if (slideCount === 0) {
    return null
  }

  const activeSlide = slides[activeIndex] ?? slides[0]

  return (
    <section
      id={content.anchorId}
      aria-roledescription="carousel"
      aria-label={content.ariaLabel}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onFocusCapture={() => setIsInteracting(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsInteracting(false)
        }
      }}
      className="focus-on-dark relative overflow-hidden bg-foreground text-primary-foreground"
    >
      {/* Background slide images — only the initial slide is prioritized and mounted initially */}
      <div className="absolute inset-0" aria-hidden="true">
        {slides.map((slide, index) => {
          const isActive = index === activeIndex
          const shouldMount = index === 0 || isActive || visitedSlides.has(index)
          if (!shouldMount) return null

          return (
            <div
              key={slide.id}
              className={cn(
                "absolute inset-0 transition-[opacity,transform] duration-(--duration-reveal-media) ease-(--ease-reveal)",
                isActive ? "scale-100 opacity-100" : "pointer-events-none scale-[1.01] opacity-0"
              )}
            >
              <Image
                src={slide.image.src}
                alt={slide.image.alt}
                fill
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : undefined}
                sizes="100vw"
                className={cn(
                  "object-cover object-center",
                  isActive && "motion-hero-cinematic"
                )}
              />
            </div>
          )
        })}

        {/* Top scrim for transparent navbar legibility + rich left-side forest-green gradient fading into bright imagery */}
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-(--forest-950)/75 via-(--forest-950)/25 to-transparent" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgb(15 28 20 / 0.96) 0%, rgb(15 28 20 / 0.92) 24%, rgb(15 28 20 / 0.68) 42%, rgb(15 28 20 / 0.2) 58%, transparent 72%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-(--forest-950)/55 via-(--forest-950)/15 to-transparent" />
      </div>

      {/* Screen-reader live region for slide changes */}
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <div className="page-container relative z-10 flex min-h-[100svh] flex-col justify-between pt-24 pb-8 sm:pt-28 sm:pb-10 lg:pt-32 lg:pb-12">
        {/* Left-aligned editorial content */}
        <div
          key={activeSlide.id}
          role="group"
          aria-roledescription="slide"
          aria-label={`${activeIndex + 1} of ${slideCount}`}
          className="my-auto max-w-2xl py-6 lg:py-8"
        >
          <div className="motion-hero-rise flex flex-wrap items-center gap-3">
            <span className="type-label text-secondary">
              {activeSlide.eyebrow}
            </span>
            {activeSlide.visualNote ? (
              <Badge
                variant="outline"
                className="border-primary-foreground/35 bg-foreground/45 text-primary-foreground backdrop-blur-xs"
              >
                {activeSlide.visualNote}
              </Badge>
            ) : null}
            <PlaceholderTag show={Boolean(activeSlide.image.placeholder)}>
              {placeholderLabel}
            </PlaceholderTag>
          </div>

          <h1
            className="motion-hero-title type-display mt-4 min-h-[2.15em] text-white"
            style={revealIndex(1)}
          >
            {activeSlide.headlineLead}{" "}
            <span className="font-normal italic text-secondary">
              {activeSlide.headlineAccent}
            </span>
          </h1>

          <p
            className="motion-hero-rise type-lead mt-5 min-h-[4.8em] max-w-xl text-primary-foreground/90"
            style={revealIndex(2)}
          >
            {activeSlide.description}
          </p>

          <div
            className="motion-hero-rise mt-8 flex flex-wrap items-center gap-4"
            style={revealIndex(3)}
          >
            <Link
              href={activeSlide.primaryAction.href}
              className={buttonVariants({
                variant: "default",
                size: "default",
                className: "border-primary-foreground/20 px-6",
              })}
            >
              {activeSlide.primaryAction.label}
              <ArrowRight aria-hidden data-icon="inline-end" />
            </Link>
            <Link
              href={activeSlide.secondaryAction.href}
              className={buttonVariants({
                variant: "inverse-outline",
                size: "default",
                className: "bg-foreground/35 px-6 backdrop-blur-xs",
              })}
            >
              {activeSlide.secondaryAction.label}
              {activeSlide.secondaryAction.href === "/#contact" ? (
                <Send aria-hidden data-icon="inline-end" />
              ) : (
                <ArrowRight aria-hidden data-icon="inline-end" />
              )}
            </Link>
          </div>
        </div>

        {/* Bottom bar: controls & counter (left) + thumbnails (right) */}
        <div
          className="motion-hero-rise flex flex-col gap-5 pt-4 sm:flex-row sm:items-end sm:justify-between"
          style={revealIndex(4)}
        >
          {/* Bottom-left: prev/next arrows, counter */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handlePrevious}
                aria-label="Previous slide"
                className="border-white/35 bg-foreground/35 text-white backdrop-blur-md hover:border-white hover:bg-white/20 hover:text-white"
              >
                <ChevronLeft aria-hidden />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleNext}
                aria-label="Next slide"
                className="border-white/35 bg-foreground/35 text-white backdrop-blur-md hover:border-white hover:bg-white/20 hover:text-white"
              >
                <ChevronRight aria-hidden />
              </Button>
            </div>

            <div
              className="type-meta px-2 text-primary-foreground/90 select-none"
              aria-hidden="true"
            >
              <span className="font-semibold text-white">
                {formatSlideNumber(activeIndex)}
              </span>
              <span className="mx-1.5 text-primary-foreground/60">/</span>
              <span className="text-primary-foreground/80">
                {formatSlideNumber(slideCount - 1)}
              </span>
            </div>
          </div>

          {/* Bottom-right: three image thumbnails */}
          <div
            className="flex items-center gap-2.5 sm:gap-3"
            role="group"
            aria-label="Choose a slide"
          >
            {slides.map((slide, index) => {
              const isActive = index === activeIndex
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(index)}
                  aria-label={`Slide ${index + 1}: ${slide.eyebrow}`}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "relative h-12 w-20 shrink-0 cursor-pointer overflow-hidden rounded-image transition-[opacity,border-color,transform] duration-(--duration-fast) ease-(--ease-standard) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-14 sm:w-24",
                    isActive
                      ? "border-2 border-secondary opacity-100"
                      : "border border-primary-foreground/35 opacity-65 hover:border-secondary/80 hover:opacity-95"
                  )}
                >
                  <Image
                    src={slide.image.src}
                    alt=""
                    width={112}
                    height={64}
                    sizes="(min-width: 640px) 96px, 80px"
                    className="h-full w-full object-cover"
                  />
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
