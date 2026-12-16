"use client"

import * as React from "react"
import Image from "next/image"
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PlaceholderTag } from "@/components/ui/placeholder-tag"
import { TextLink } from "@/components/ui/text-link"
import { cn } from "@/lib/utils"
import type { ProjectItem } from "@/types/content"

const SWIPE_THRESHOLD_PX = 48
const DRAG_ACTIVATION_PX = 8
const MAX_DRAG_OFFSET_PX = 120

function formatCounter(index: number): string {
  return String(index + 1).padStart(2, "0")
}

function clampDragOffset(deltaX: number): number {
  return Math.max(-MAX_DRAG_OFFSET_PX, Math.min(MAX_DRAG_OFFSET_PX, deltaX))
}

function getStackLayerClasses(relativeIndex: number): string {
  if (relativeIndex === 0) {
    return "relative z-30 opacity-100 pointer-events-auto shadow-[0_14px_34px_-14px_rgba(22,38,28,0.18)]"
  }
  if (relativeIndex === 1) {
    return "pointer-events-none absolute inset-0 z-20 translate-x-4 translate-y-1.5 rotate-[2.25deg] scale-[0.98] opacity-95 select-none shadow-sm sm:translate-x-5 sm:translate-y-2"
  }
  if (relativeIndex === 2) {
    return "pointer-events-none absolute inset-0 z-10 translate-x-7 translate-y-3 rotate-[4.5deg] scale-[0.96] opacity-85 select-none shadow-xs sm:translate-x-10 sm:translate-y-4"
  }
  return "pointer-events-none absolute inset-0 z-0 translate-x-7 translate-y-3 rotate-[4.5deg] scale-[0.94] opacity-0 select-none sm:translate-x-10 sm:translate-y-4"
}

export function ProjectsDeck({
  projects,
  ariaLabel,
  previousLabel,
  nextLabel,
  defaultActionLabel,
  placeholderLabel,
}: {
  projects: ProjectItem[]
  ariaLabel: string
  previousLabel: string
  nextLabel: string
  defaultActionLabel: string
  placeholderLabel: string
}) {
  const projectCount = projects.length
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [dragOffsetX, setDragOffsetX] = React.useState(0)
  const [isDragging, setIsDragging] = React.useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState("")
  const safeActiveIndex = projectCount > 0 ? activeIndex % projectCount : 0

  const pointerStartRef = React.useRef<{
    id: number
    x: number
    y: number
    captured: boolean
  } | null>(null)

  React.useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches)
    updatePreference()
    mediaQuery.addEventListener("change", updatePreference)
    return () => mediaQuery.removeEventListener("change", updatePreference)
  }, [])

  const goToProject = React.useCallback(
    (nextIndex: number) => {
      if (projectCount <= 1) return
      const normalized = ((nextIndex % projectCount) + projectCount) % projectCount
      setActiveIndex(normalized)
      const target = projects[normalized]
      const locationSuffix = target.location ? `, ${target.location}` : ""
      setAnnouncement(
        `Project ${normalized + 1} of ${projectCount}: ${target.title}${locationSuffix}`
      )
    },
    [projectCount, projects]
  )

  const handlePrevious = React.useCallback(() => {
    goToProject(safeActiveIndex - 1)
  }, [safeActiveIndex, goToProject])

  const handleNext = React.useCallback(() => {
    goToProject(safeActiveIndex + 1)
  }, [safeActiveIndex, goToProject])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (projectCount <= 1) return
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      handlePrevious()
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      handleNext()
    } else if (event.key === "Home") {
      event.preventDefault()
      goToProject(0)
    } else if (event.key === "End") {
      event.preventDefault()
      goToProject(projectCount - 1)
    }
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (projectCount <= 1) return
    if (event.pointerType === "mouse" && event.button !== 0) return
    const target = event.target as HTMLElement | null
    if (target?.closest("a, button")) return

    pointerStartRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      captured: false,
    }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current
    if (!start || start.id !== event.pointerId) return

    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y

    if (!start.captured) {
      if (
        Math.abs(deltaX) >= DRAG_ACTIVATION_PX &&
        Math.abs(deltaX) > Math.abs(deltaY)
      ) {
        start.captured = true
        setIsDragging(true)
        event.currentTarget.setPointerCapture(event.pointerId)
      } else {
        return
      }
    }

    if (!prefersReducedMotion) {
      setDragOffsetX(clampDragOffset(deltaX))
    }
  }

  const resetPointerGesture = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current
    if (!start || start.id !== event.pointerId) return

    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    const wasCaptured = start.captured
    pointerStartRef.current = null
    setIsDragging(false)
    setDragOffsetX(0)

    if (wasCaptured && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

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

  if (projectCount === 0) return null

  const stackPaddingClass =
    projectCount >= 3
      ? "pr-8 pb-5 sm:pr-11 sm:pb-6"
      : projectCount === 2
        ? "pr-4 pb-2.5 sm:pr-6 sm:pb-3"
        : ""

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="mx-auto flex w-full max-w-[564px] flex-col gap-5 rounded-hero focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring lg:mr-0 lg:ml-auto"
    >
      {/* Screen-reader live region for project changes */}
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {/* Stacked card stage */}
      <div className="overflow-x-clip">
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={resetPointerGesture}
          onPointerCancel={resetPointerGesture}
          className={cn(
            "relative touch-pan-y select-none",
            projectCount > 1 && "cursor-grab active:cursor-grabbing",
            stackPaddingClass
          )}
        >
          <div className="relative">
            {projects.map((project, index) => {
              const relativeIndex =
                ((index - safeActiveIndex) % projectCount + projectCount) % projectCount
              const isActive = relativeIndex === 0
              const actionLabel = project.action?.label ?? defaultActionLabel
              const actionHref = project.action?.href ?? "/#contact"

              return (
                <article
                  key={project.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${projectCount}: ${project.title}`}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  style={
                    isActive && dragOffsetX !== 0
                      ? { transform: `translate3d(${dragOffsetX}px, 0, 0)` }
                      : undefined
                  }
                  className={cn(
                    "overflow-hidden rounded-hero border border-border/80 bg-surface-raised",
                    !isDragging &&
                      "transition-[transform,opacity] duration-(--duration-base) ease-(--ease-reveal)",
                    getStackLayerClasses(relativeIndex)
                  )}
                >
                  {/* Edge-to-edge ~5:4 landscape project image */}
                  <div className="relative aspect-5/4 w-full overflow-hidden bg-sand-tint">
                    <Image
                      src={project.image.src}
                      alt={project.image.alt}
                      fill
                      loading="lazy"
                      draggable={false}
                      sizes="(min-width: 1024px) 520px, (min-width: 640px) 520px, 92vw"
                      className="object-cover object-center"
                    />
                    {project.visualNote ? (
                      <Badge
                        variant="outline"
                        className="absolute top-3.5 left-3.5 border-primary-foreground/25 bg-foreground/75 text-primary-foreground/95 backdrop-blur-xs"
                      >
                        {project.visualNote}
                      </Badge>
                    ) : null}
                    {project.placeholder ? (
                      <div className="absolute top-3.5 right-3.5">
                        <PlaceholderTag show>{placeholderLabel}</PlaceholderTag>
                      </div>
                    ) : null}
                  </div>

                  {/* Compact bottom info panel: title + location left, compact action right */}
                  <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5">
                    <div className="flex min-h-[3.125rem] flex-col justify-center">
                      <h3 className="type-h3 text-foreground">
                        {project.title}
                      </h3>
                      {project.location ? (
                        <p className="type-small mt-1 flex items-center gap-1.5 text-muted-foreground">
                          <MapPin
                            aria-hidden
                            className="size-3.5 shrink-0 text-primary"
                          />
                          <span>{project.location}</span>
                        </p>
                      ) : null}
                    </div>

                    <TextLink
                      href={actionHref}
                      tabIndex={isActive ? undefined : -1}
                      className="inline-flex shrink-0 items-center gap-1 font-sans text-sm font-semibold text-foreground no-underline hover:text-link-hover hover:no-underline"
                    >
                      <span>{actionLabel}</span>
                      <ArrowUpRight aria-hidden className="size-4 shrink-0" />
                    </TextLink>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </div>

      {/* Counter on left, circular prev/next controls on right */}
      {projectCount > 1 ? (
        <div
          className={cn(
            "flex items-center justify-between gap-4",
            projectCount >= 3 ? "pr-8 sm:pr-11" : projectCount === 2 ? "pr-4 sm:pr-6" : ""
          )}
        >
          <div
            className="type-meta text-muted-foreground select-none"
            aria-hidden="true"
          >
            <span className="font-semibold text-foreground">
              {formatCounter(safeActiveIndex)}
            </span>
            <span className="mx-1.5 text-border-strong">/</span>
            <span>{formatCounter(projectCount - 1)}</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handlePrevious}
              aria-label={previousLabel}
              className="size-10 border-border bg-surface-raised text-foreground hover:border-outline-forest hover:bg-accent sm:size-11"
            >
              <ChevronLeft aria-hidden />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleNext}
              aria-label={nextLabel}
              className="size-10 border-border bg-surface-raised text-foreground hover:border-outline-forest hover:bg-accent sm:size-11"
            >
              <ChevronRight aria-hidden />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
