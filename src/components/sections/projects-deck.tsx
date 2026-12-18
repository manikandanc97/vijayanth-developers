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

const DRAG_ACTIVATION_PX = 6
const FLICK_VELOCITY_PX_PER_MS = 0.35
const FLICK_MIN_DISTANCE_PX = 14
const SWIPE_TRANSITION_MS = 380
const FLICK_TRANSITION_MS = 300
const SNAP_BACK_MS = 260
const SWAP_PROGRESS_POINT = 0.42

interface CardPose {
  x: number
  y: number
  rot: number
  scale: number
  opacity: number
  zIndex: number
}

interface ActiveTransition {
  fromIndex: number
  toIndex: number
  direction: 1 | -1
  startTime: number
  duration: number
  peakX: number
  peakRot: number
  startPoses: CardPose[]
  targetSlots: number[]
}

function formatCounter(index: number): string {
  return String(index + 1).padStart(2, "0")
}

function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t
}

/** Smooth spring-like ease-out with controlled deceleration and zero overshoot bounce. */
function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - t, 4)
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function getRestingPose(signedOffset: number, isCompact: boolean): CardPose {
  if (signedOffset === 0) {
    return { x: 0, y: 0, rot: 0, scale: 1, opacity: 1, zIndex: 30 }
  }
  const abs = Math.abs(signedOffset)
  const sign = signedOffset > 0 ? 1 : -1

  if (abs === 1) {
    return {
      x: sign * (isCompact ? 18 : 24),
      y: 0,
      rot: sign * 2.5,
      scale: 1,
      opacity: 0.96,
      zIndex: 20,
    }
  }
  if (abs === 2) {
    return {
      x: sign * (isCompact ? 32 : 44),
      y: 0,
      rot: sign * 5,
      scale: 1,
      opacity: 0.88,
      zIndex: 10,
    }
  }
  return {
    x: sign * (isCompact ? 32 : 44),
    y: 0,
    rot: sign * 5,
    scale: 1,
    opacity: 0,
    zIndex: 0,
  }
}

function getStackLayerClasses(
  signedOffset: number,
  isLayoutAnchor: boolean
): string {
  const positionClass = isLayoutAnchor ? "relative" : "absolute inset-0"

  if (signedOffset === 0) {
    return `${positionClass} z-30 opacity-100 pointer-events-auto shadow-[0_14px_34px_-14px_rgba(22,38,28,0.18)]`
  }
  if (signedOffset === 1) {
    return `${positionClass} pointer-events-none z-20 translate-x-[18px] rotate-[2.5deg] opacity-96 select-none shadow-sm sm:translate-x-[24px]`
  }
  if (signedOffset === -1) {
    return `${positionClass} pointer-events-none z-20 -translate-x-[18px] -rotate-[2.5deg] opacity-96 select-none shadow-sm sm:-translate-x-[24px]`
  }
  if (signedOffset === 2) {
    return `${positionClass} pointer-events-none z-10 translate-x-[32px] rotate-[5deg] opacity-88 select-none shadow-xs sm:translate-x-[44px]`
  }
  if (signedOffset === -2) {
    return `${positionClass} pointer-events-none z-10 -translate-x-[32px] -rotate-[5deg] opacity-88 select-none shadow-xs sm:-translate-x-[44px]`
  }
  const signClass =
    signedOffset > 0
      ? "translate-x-[32px] rotate-[5deg] sm:translate-x-[44px]"
      : "-translate-x-[32px] -rotate-[5deg] sm:-translate-x-[44px]"
  return `${positionClass} pointer-events-none z-0 opacity-0 select-none ${signClass}`
}

function clearPoseFromElement(el: HTMLElement | null) {
  if (!el) return
  el.style.translate = ""
  el.style.rotate = ""
  el.style.scale = ""
  el.style.opacity = ""
  el.style.zIndex = ""
}

function applyPoseToElement(el: HTMLElement | null, pose: CardPose) {
  if (!el) return
  el.style.translate = `${pose.x.toFixed(2)}px ${pose.y.toFixed(2)}px 0px`
  el.style.rotate = `${pose.rot.toFixed(3)}deg`
  el.style.scale = pose.scale.toFixed(4)
  el.style.opacity = pose.opacity.toFixed(3)
  el.style.zIndex = String(pose.zIndex)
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
  const [isDragging, setIsDragging] = React.useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState("")
  const safeActiveIndex = projectCount > 0 ? activeIndex % projectCount : 0

  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const cardRefs = React.useRef<(HTMLElement | null)[]>([])
  const activeIndexRef = React.useRef(safeActiveIndex)
  const currentPosesRef = React.useRef<CardPose[]>([])
  const transitionRef = React.useRef<ActiveTransition | null>(null)
  const rafRef = React.useRef<number | null>(null)
  const didDragRef = React.useRef(false)

  const pointerStartRef = React.useRef<{
    id: number
    x: number
    y: number
    captured: boolean
    lastX: number
    lastTime: number
    velocityX: number
  } | null>(null)

  React.useEffect(() => {
    activeIndexRef.current = safeActiveIndex
  }, [safeActiveIndex])

  React.useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches)
    updatePreference()
    mediaQuery.addEventListener("change", updatePreference)
    return () => mediaQuery.removeEventListener("change", updatePreference)
  }, [])

  const getStageMetrics = React.useCallback(() => {
    const width = stageRef.current?.offsetWidth ?? 520
    const isCompact = typeof window !== "undefined" ? window.innerWidth < 640 : false
    return { width, isCompact }
  }, [])

  const stopAnimation = React.useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    transitionRef.current = null
  }, [])

  const applyRestingPoses = React.useCallback(
    (centerIndex: number) => {
      if (projectCount === 0) return
      const { isCompact } = getStageMetrics()
      const nextPoses: CardPose[] = []
      for (let i = 0; i < projectCount; i++) {
        const signedOffset = i - centerIndex
        const pose = getRestingPose(signedOffset, isCompact)
        nextPoses.push(pose)
        clearPoseFromElement(cardRefs.current[i])
      }
      currentPosesRef.current = nextPoses
    },
    [getStageMetrics, projectCount]
  )

  React.useEffect(() => {
    if (transitionRef.current === null && !isDragging) {
      applyRestingPoses(safeActiveIndex)
    }
  }, [safeActiveIndex, isDragging, applyRestingPoses])

  React.useEffect(() => {
    const handleResize = () => {
      if (transitionRef.current === null && !isDragging) {
        applyRestingPoses(activeIndexRef.current)
      }
    }
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [isDragging, applyRestingPoses])

  React.useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  const announceProject = React.useCallback(
    (index: number) => {
      const target = projects[index]
      if (!target) return
      const locationSuffix = target.location ? `, ${target.location}` : ""
      setAnnouncement(
        `Project ${index + 1} of ${projectCount}: ${target.title}${locationSuffix}`
      )
    },
    [projectCount, projects]
  )

  const startTransition = React.useCallback(
    (nextIndex: number, direction: 1 | -1, duration = SWIPE_TRANSITION_MS) => {
      if (projectCount <= 1) return
      const toIndex = ((nextIndex % projectCount) + projectCount) % projectCount
      const fromIndex = activeIndexRef.current

      if (prefersReducedMotion) {
        stopAnimation()
        activeIndexRef.current = toIndex
        setActiveIndex(toIndex)
        announceProject(toIndex)
        applyRestingPoses(toIndex)
        return
      }

      const { width, isCompact } = getStageMetrics()
      const startPoses =
        currentPosesRef.current.length === projectCount
          ? currentPosesRef.current.map((p) => ({ ...p }))
          : Array.from({ length: projectCount }, (_, i) => {
              return getRestingPose(i - fromIndex, isCompact)
            })

      stopAnimation()

      const targetSlots = Array.from({ length: projectCount }, (_, i) => {
        return i - toIndex
      })

      const defaultPeakX = -direction * Math.min(165, Math.round(width * 0.38))
      const startOutX = startPoses[fromIndex]?.x ?? 0
      const peakX =
        direction === 1
          ? Math.min(defaultPeakX, startOutX)
          : Math.max(defaultPeakX, startOutX)

      const defaultPeakRot = -direction * 5
      const startOutRot = startPoses[fromIndex]?.rot ?? 0
      const peakRot =
        direction === 1
          ? Math.min(defaultPeakRot, startOutRot)
          : Math.max(defaultPeakRot, startOutRot)

      const transition: ActiveTransition = {
        fromIndex,
        toIndex,
        direction,
        startTime: performance.now(),
        duration,
        peakX,
        peakRot,
        startPoses,
        targetSlots,
      }
      transitionRef.current = transition

      activeIndexRef.current = toIndex
      setActiveIndex(toIndex)
      announceProject(toIndex)

      const step = (now: number) => {
        if (transitionRef.current !== transition) return
        const elapsed = now - transition.startTime
        const rawT = Math.min(1, Math.max(0, elapsed / transition.duration))
        const easedT = easeOutQuint(rawT)
        const { isCompact: compactNow } = getStageMetrics()

        const nextPoses: CardPose[] = []

        for (let i = 0; i < projectCount; i++) {
          const startPose = transition.startPoses[i]
          const endPose = getRestingPose(transition.targetSlots[i], compactNow)

          if (i === transition.fromIndex) {
            if (rawT < SWAP_PROGRESS_POINT) {
              const phaseT = easeInOutCubic(rawT / SWAP_PROGRESS_POINT)
              const pose: CardPose = {
                x: lerp(startPose.x, transition.peakX, phaseT),
                y: lerp(startPose.y, 10, phaseT),
                rot: lerp(startPose.rot, transition.peakRot, phaseT),
                scale: 1,
                opacity: 1,
                zIndex: 30,
              }
              nextPoses.push(pose)
              applyPoseToElement(cardRefs.current[i], pose)
            } else {
              const phaseT = easeOutQuint(
                (rawT - SWAP_PROGRESS_POINT) / (1 - SWAP_PROGRESS_POINT)
              )
              const tuckedZ =
                rawT >= 1
                  ? endPose.zIndex
                  : Math.abs(transition.targetSlots[i]) === 1
                    ? 15
                    : Math.min(5, endPose.zIndex)
              const pose: CardPose = {
                x: lerp(transition.peakX, endPose.x, phaseT),
                y: lerp(10, endPose.y, phaseT),
                rot: lerp(transition.peakRot, endPose.rot, phaseT),
                scale: 1,
                opacity: lerp(1, endPose.opacity, phaseT),
                zIndex: tuckedZ,
              }
              nextPoses.push(pose)
              applyPoseToElement(cardRefs.current[i], pose)
            }
          } else {
            const zIndex =
              i === transition.toIndex
                ? rawT >= SWAP_PROGRESS_POINT
                  ? 30
                  : 25
                : endPose.zIndex
            const pose: CardPose = {
              x: lerp(startPose.x, endPose.x, easedT),
              y: lerp(startPose.y, endPose.y, easedT),
              rot: lerp(startPose.rot, endPose.rot, easedT),
              scale: lerp(startPose.scale, endPose.scale, easedT),
              opacity: lerp(startPose.opacity, endPose.opacity, easedT),
              zIndex,
            }
            nextPoses.push(pose)
            applyPoseToElement(cardRefs.current[i], pose)
          }
        }

        currentPosesRef.current = nextPoses

        if (rawT < 1) {
          rafRef.current = requestAnimationFrame(step)
        } else {
          rafRef.current = null
          transitionRef.current = null
          applyRestingPoses(toIndex)
        }
      }

      rafRef.current = requestAnimationFrame(step)
    },
    [
      projectCount,
      prefersReducedMotion,
      stopAnimation,
      announceProject,
      applyRestingPoses,
      getStageMetrics,
    ]
  )

  const startSnapBack = React.useCallback(() => {
    if (projectCount <= 1) return
    const { isCompact } = getStageMetrics()
    const centerIndex = activeIndexRef.current
    const startPoses =
      currentPosesRef.current.length === projectCount
        ? currentPosesRef.current.map((p) => ({ ...p }))
        : Array.from({ length: projectCount }, (_, i) => {
            return getRestingPose(i - centerIndex, isCompact)
          })

    stopAnimation()
    const startTime = performance.now()

    const step = (now: number) => {
      const rawT = Math.min(1, Math.max(0, (now - startTime) / SNAP_BACK_MS))
      const easedT = easeOutQuint(rawT)
      const { isCompact: compactNow } = getStageMetrics()
      const nextPoses: CardPose[] = []

      for (let i = 0; i < projectCount; i++) {
        const endPose = getRestingPose(i - centerIndex, compactNow)
        const startPose = startPoses[i]
        const pose: CardPose = {
          x: lerp(startPose.x, endPose.x, easedT),
          y: lerp(startPose.y, endPose.y, easedT),
          rot: lerp(startPose.rot, endPose.rot, easedT),
          scale: lerp(startPose.scale, endPose.scale, easedT),
          opacity: lerp(startPose.opacity, endPose.opacity, easedT),
          zIndex: endPose.zIndex,
        }
        nextPoses.push(pose)
        applyPoseToElement(cardRefs.current[i], pose)
      }

      currentPosesRef.current = nextPoses

      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(step)
      } else {
        rafRef.current = null
        applyRestingPoses(centerIndex)
      }
    }

    rafRef.current = requestAnimationFrame(step)
  }, [projectCount, getStageMetrics, stopAnimation, applyRestingPoses])

  const applyDragPoses = React.useCallback(
    (deltaX: number) => {
      const { width, isCompact } = getStageMetrics()
      const centerIndex = activeIndexRef.current
      const dir: 1 | -1 = deltaX < 0 ? 1 : -1
      const targetIndex = centerIndex + dir
      const isAtBoundary = targetIndex < 0 || targetIndex >= projectCount
      const incomingIndex = isAtBoundary ? -1 : targetIndex

      const maxTravel = isAtBoundary
        ? Math.min(44, Math.round(width * 0.12))
        : Math.min(165, Math.round(width * 0.4))
      const absX = Math.abs(deltaX)
      const effectiveAbsX = maxTravel * (1 - Math.exp(-absX / (width * 0.36)))
      const effectiveX = Math.sign(deltaX) * effectiveAbsX
      const dragProgress = isAtBoundary ? 0 : Math.min(1, absX / (width * 0.42))

      const nextPoses: CardPose[] = []

      for (let i = 0; i < projectCount; i++) {
        const signedOffset = i - centerIndex

        if (signedOffset === 0) {
          const pose: CardPose = {
            x: effectiveX,
            y: isAtBoundary ? 0 : Math.min(8, effectiveAbsX * 0.045),
            rot: isAtBoundary
              ? Math.max(-2, Math.min(2, (effectiveX / maxTravel) * 1.5))
              : Math.max(-5.5, Math.min(5.5, (effectiveX / maxTravel) * 5)),
            scale: 1,
            opacity: 1,
            zIndex: 30,
          }
          nextPoses.push(pose)
          applyPoseToElement(cardRefs.current[i], pose)
        } else if (i === incomingIndex) {
          const fromPose = getRestingPose(signedOffset, isCompact)
          const toPose = getRestingPose(0, isCompact)
          const t = dragProgress * 0.65
          const pose: CardPose = {
            x: lerp(fromPose.x, toPose.x, t),
            y: lerp(fromPose.y, toPose.y, t),
            rot: lerp(fromPose.rot, toPose.rot, t),
            scale: lerp(fromPose.scale, toPose.scale, t),
            opacity: lerp(fromPose.opacity, toPose.opacity, t),
            zIndex: 25,
          }
          nextPoses.push(pose)
          applyPoseToElement(cardRefs.current[i], pose)
        } else {
          const fromPose = getRestingPose(signedOffset, isCompact)
          const toPose = getRestingPose(signedOffset - dir, isCompact)
          const t = dragProgress * 0.45
          const pose: CardPose = {
            x: lerp(fromPose.x, toPose.x, t),
            y: lerp(fromPose.y, toPose.y, t),
            rot: lerp(fromPose.rot, toPose.rot, t),
            scale: lerp(fromPose.scale, toPose.scale, t),
            opacity: lerp(fromPose.opacity, toPose.opacity, t),
            zIndex: fromPose.zIndex,
          }
          nextPoses.push(pose)
          applyPoseToElement(cardRefs.current[i], pose)
        }
      }

      currentPosesRef.current = nextPoses
    },
    [getStageMetrics, projectCount]
  )

  const goToProject = React.useCallback(
    (nextIndex: number) => {
      if (projectCount <= 1) return
      const clamped = Math.max(0, Math.min(projectCount - 1, nextIndex))
      if (clamped === activeIndexRef.current) return
      const direction: 1 | -1 = clamped > activeIndexRef.current ? 1 : -1
      startTransition(clamped, direction, SWIPE_TRANSITION_MS)
    },
    [projectCount, startTransition]
  )

  const handlePrevious = React.useCallback(() => {
    if (activeIndexRef.current <= 0) return
    startTransition(activeIndexRef.current - 1, -1, SWIPE_TRANSITION_MS)
  }, [startTransition])

  const handleNext = React.useCallback(() => {
    if (activeIndexRef.current >= projectCount - 1) return
    startTransition(activeIndexRef.current + 1, 1, SWIPE_TRANSITION_MS)
  }, [projectCount, startTransition])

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

    didDragRef.current = false
    if (transitionRef.current === null && rafRef.current !== null) {
      stopAnimation()
    }

    pointerStartRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      captured: false,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocityX: 0,
    }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current
    if (!start || start.id !== event.pointerId) return

    const now = performance.now()
    const dt = now - start.lastTime
    if (dt > 0) {
      const instantVelocity = (event.clientX - start.lastX) / dt
      start.velocityX = start.velocityX * 0.4 + instantVelocity * 0.6
      start.lastX = event.clientX
      start.lastTime = now
    }

    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y

    if (!start.captured) {
      if (
        Math.abs(deltaY) >= DRAG_ACTIVATION_PX &&
        Math.abs(deltaY) > Math.abs(deltaX)
      ) {
        pointerStartRef.current = null
        return
      }
      if (
        Math.abs(deltaX) >= DRAG_ACTIVATION_PX &&
        Math.abs(deltaX) > Math.abs(deltaY) * 1.15
      ) {
        start.captured = true
        didDragRef.current = true
        setIsDragging(true)
        event.currentTarget.setPointerCapture(event.pointerId)
      } else {
        return
      }
    }

    if (!prefersReducedMotion) {
      applyDragPoses(deltaX)
    }
  }

  const resetPointerGesture = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current
    if (!start || start.id !== event.pointerId) return

    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    const wasCaptured = start.captured
    const velocityX = start.velocityX
    pointerStartRef.current = null
    setIsDragging(false)

    if (wasCaptured && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    if (wasCaptured) {
      window.setTimeout(() => {
        didDragRef.current = false
      }, 0)
    }

    const { width } = getStageMetrics()
    const swipeThreshold = Math.min(56, Math.round(width * 0.14))
    const isCancelled = event.type === "pointercancel"
    const isDistanceSwipe =
      !isCancelled &&
      Math.abs(deltaX) >= swipeThreshold &&
      Math.abs(deltaX) > Math.abs(deltaY)
    const isFlickSwipe =
      !isCancelled &&
      Math.abs(velocityX) >= FLICK_VELOCITY_PX_PER_MS &&
      Math.abs(deltaX) >= FLICK_MIN_DISTANCE_PX &&
      Math.sign(velocityX) === Math.sign(deltaX)

    const direction: 1 | -1 = deltaX < 0 ? 1 : -1
    const targetIndex = activeIndexRef.current + direction
    const canSwipeInDirection = targetIndex >= 0 && targetIndex < projectCount

    if ((isDistanceSwipe || isFlickSwipe) && canSwipeInDirection) {
      const duration = isFlickSwipe ? FLICK_TRANSITION_MS : SWIPE_TRANSITION_MS
      startTransition(targetIndex, direction, duration)
    } else if (wasCaptured && !prefersReducedMotion) {
      startSnapBack()
    }
  }

  const handleClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (didDragRef.current) {
      event.preventDefault()
      event.stopPropagation()
      didDragRef.current = false
    }
  }

  if (projectCount === 0) return null

  const stackPaddingClass =
    projectCount >= 3
      ? "px-7 pb-4 sm:px-11 sm:pb-5"
      : projectCount === 2
        ? "px-5 pb-3 sm:px-6 sm:pb-4"
        : ""

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="mx-auto flex w-full max-w-[480px] flex-col gap-5 rounded-hero focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring lg:mr-0 lg:ml-auto"
    >
      {/* Screen-reader live region for project changes */}
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {/* Stacked card stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={resetPointerGesture}
        onPointerCancel={resetPointerGesture}
        onClickCapture={handleClickCapture}
        className={cn(
          "relative touch-pan-y select-none",
          projectCount > 1 && "cursor-grab active:cursor-grabbing",
          stackPaddingClass
        )}
      >
          <div ref={stageRef} className="relative">
            {projects.map((project, index) => {
              const signedOffset = index - safeActiveIndex
              const isActive = signedOffset === 0
              const actionLabel = project.action?.label ?? defaultActionLabel
              const actionHref = project.action?.href ?? "/#contact"

              return (
                <article
                  key={project.id}
                  ref={(el) => {
                    cardRefs.current[index] = el
                  }}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${projectCount}: ${project.title}`}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  style={{ "--project-reveal-index": index } as React.CSSProperties}
                  className={cn(
                    "motion-project-card interaction-image-group flex h-full flex-col overflow-hidden rounded-hero border border-border/80 bg-surface-raised will-change-transform",
                    getStackLayerClasses(signedOffset, index === 0)
                  )}
                >
                  {/* Edge-to-edge ~5:4 landscape project image */}
                  <div className="relative aspect-5/4 w-full shrink-0 overflow-hidden bg-sand-tint">
                    <Image
                      src={project.image.src}
                      alt={project.image.alt}
                      fill
                      loading="eager"
                      draggable={false}
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 400px, 86vw"
                      className="interaction-image-zoom object-cover object-center"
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
                    <div className="flex min-h-[3.75rem] flex-col justify-center">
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
                      className="group/project-link inline-flex shrink-0 items-center gap-1 font-sans text-sm font-semibold text-primary no-underline hover:text-electric-hover hover:no-underline"
                    >
                      <span>{actionLabel}</span>
                      <ArrowUpRight
                        aria-hidden
                        className="size-4 shrink-0 transition-transform duration-(--duration-interaction) ease-(--ease-reveal) group-hover/project-link:translate-x-1"
                      />
                    </TextLink>
                  </div>
                </article>
              )
            })}
          </div>
        </div>

      {/* Counter on left, circular prev/next controls on right */}
      {projectCount > 1 ? (
        <div
          className={cn(
            "flex items-center justify-between gap-4",
            projectCount >= 3 ? "px-7 sm:px-11" : projectCount === 2 ? "px-5 sm:px-6" : ""
          )}
        >
          <div
            className="type-meta text-muted-foreground select-none"
            aria-hidden="true"
          >
            <span className="font-semibold text-electric">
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
              disabled={safeActiveIndex <= 0}
              aria-label={previousLabel}
              className="interaction-carousel-control size-10 border-primary/50 bg-surface-raised text-primary disabled:cursor-not-allowed disabled:opacity-40 sm:size-11"
            >
              <ChevronLeft aria-hidden />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleNext}
              disabled={safeActiveIndex >= projectCount - 1}
              aria-label={nextLabel}
              className="interaction-carousel-control size-10 border-primary/50 bg-surface-raised text-primary disabled:cursor-not-allowed disabled:opacity-40 sm:size-11"
            >
              <ChevronRight aria-hidden />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
