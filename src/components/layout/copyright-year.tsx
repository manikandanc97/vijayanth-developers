"use client"

import { useSyncExternalStore } from "react"

const emptySubscribe = () => () => {}

export function CopyrightYear({ fallbackYear = 2026 }: { fallbackYear?: number }) {
  const year = useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => fallbackYear
  )

  return <>{year}</>
}
