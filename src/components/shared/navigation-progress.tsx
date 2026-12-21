"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

function NavigationProgressInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams?.toString() ?? "";
  const routeKey = `${pathname}?${searchKey}`;
  const isAdminRoute = Boolean(pathname?.startsWith("/admin"));

  const [state, setState] = useState<"idle" | "loading" | "completing">("idle");
  const prevRouteRef = useRef(routeKey);
  const clearTimerRef = useRef<number | null>(null);
  const activeRef = useRef(false);

  // Complete and fade out cleanly as soon as pathname or searchParams updates.
  useEffect(() => {
    if (prevRouteRef.current === routeKey) return;
    prevRouteRef.current = routeKey;

    if (!activeRef.current) return;
    activeRef.current = false;

    const frame = requestAnimationFrame(() => {
      setState("completing");
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
      }
      clearTimerRef.current = window.setTimeout(() => {
        setState("idle");
      }, 260);
    });

    return () => cancelAnimationFrame(frame);
  }, [routeKey]);

  // Start immediately when clicking an internal link to a different route.
  useEffect(() => {
    if (isAdminRoute) return;

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a");
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
      ) {
        return;
      }

      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) return;
      if (nextUrl.pathname.startsWith("/admin")) return;

      const currentUrl = new URL(window.location.href);
      const isSameRoute =
        nextUrl.pathname === currentUrl.pathname &&
        nextUrl.search === currentUrl.search;
      if (isSameRoute) return;

      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
        clearTimerRef.current = null;
      }

      activeRef.current = true;
      setState("loading");
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
      }
    };
  }, [isAdminRoute]);

  if (isAdminRoute || state === "idle") {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-90 h-[2px] overflow-hidden"
    >
      <div
        className={cn(
          "nav-progress-bar h-full origin-left transition-[transform,opacity] ease-out motion-reduce:transition-none",
          state === "loading" && "scale-x-75 opacity-100 duration-700",
          state === "completing" && "scale-x-100 opacity-0 duration-250"
        )}
      />
    </div>
  );
}

export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressInner />
    </Suspense>
  );
}
