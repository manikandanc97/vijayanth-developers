"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const SAFETY_TIMEOUT_MS = 2500;
const FADE_DURATION_MS = 500;

function waitForWindowLoad(): Promise<void> {
  if (document.readyState === "complete") {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    window.addEventListener("load", () => resolve(), { once: true });
  });
}

function waitForFonts(): Promise<void> {
  if (!("fonts" in document) || !document.fonts?.ready) {
    return Promise.resolve();
  }
  return document.fonts.ready.then(() => undefined, () => undefined);
}

function waitForAboveTheFoldImages(): Promise<void> {
  const viewportHeight = window.innerHeight || 900;
  const images = Array.from(document.querySelectorAll("img")).filter((img) => {
    if (img.dataset.preloaderIgnore === "true") return false;
    const rect = img.getBoundingClientRect();
    return rect.top < viewportHeight && rect.bottom > 0 && rect.width > 0;
  });

  const pending = images.filter((img) => !img.complete);
  if (pending.length === 0) {
    return Promise.resolve();
  }

  return Promise.all(
    pending.map(
      (img) =>
        new Promise<void>((resolve) => {
          const done = () => {
            img.removeEventListener("load", done);
            img.removeEventListener("error", done);
            resolve();
          };
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
        })
    )
  ).then(() => undefined);
}

export function BrandPreloader() {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith("/admin"));

  const [mounted, setMounted] = useState(!isAdminRoute);
  const [fading, setFading] = useState(false);
  const dismissedRef = useRef(false);
  const unmountTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isAdminRoute || !mounted || dismissedRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const dismiss = () => {
      if (dismissedRef.current) return;
      dismissedRef.current = true;

      if (prefersReducedMotion) {
        setMounted(false);
        return;
      }

      setFading(true);
      // Fallback ensures unmount if a backgrounded tab skips transitionend.
      unmountTimerRef.current = window.setTimeout(() => {
        setMounted(false);
      }, FADE_DURATION_MS + 100);
    };

    const safetyTimer = window.setTimeout(dismiss, SAFETY_TIMEOUT_MS);

    Promise.all([
      waitForWindowLoad(),
      waitForFonts(),
      waitForAboveTheFoldImages(),
    ]).then(() => {
      window.clearTimeout(safetyTimer);
      dismiss();
    });

    return () => {
      window.clearTimeout(safetyTimer);
      if (unmountTimerRef.current !== null) {
        window.clearTimeout(unmountTimerRef.current);
      }
    };
  }, [isAdminRoute, mounted]);

  if (isAdminRoute || !mounted) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Vijayanth Developers"
      onTransitionEnd={(event) => {
        if (event.target === event.currentTarget && fading) {
          if (unmountTimerRef.current !== null) {
            window.clearTimeout(unmountTimerRef.current);
            unmountTimerRef.current = null;
          }
          setMounted(false);
        }
      }}
      className={cn(
        "preloader-backdrop fixed inset-0 z-100 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-500 ease-out motion-reduce:transition-none",
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      )}
    >
      <div className="flex max-w-md flex-col items-center">
        <div className="relative mb-6 flex size-24 items-center justify-center sm:size-28">
          <Image
            src="/logo/Vijayan D B.png"
            alt="Vijayanth Developers"
            width={112}
            height={112}
            preload
            loading="eager"
            sizes="112px"
            data-preloader-ignore="true"
            className="size-full scale-125 object-contain select-none"
          />
        </div>

        <p className="font-heading text-2xl font-semibold tracking-[0.22em] text-primary-foreground sm:text-3xl">
          VIJAYANTH DEVELOPERS
        </p>

        <p className="type-label mt-2.5 tracking-[0.26em] text-gold-light/85">
          CRAFTING ENDURING SPACES
        </p>

        <div
          aria-hidden="true"
          className="preloader-shimmer-track relative mt-8 h-[2px] w-48 overflow-hidden rounded-full sm:w-56"
        >
          <span className="preloader-shimmer-bar absolute inset-y-0 left-0 w-1/2 rounded-full" />
        </div>

        <p className="type-small mt-5 tracking-[0.04em] text-secondary/75">
          Vijayanth Developers &bull; Real Estate &amp; Construction
        </p>
      </div>
    </div>
  );
}
