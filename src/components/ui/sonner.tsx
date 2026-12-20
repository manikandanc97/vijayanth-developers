"use client";

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * Brand-themed shadcn/ui Sonner toaster.
 * Uses semantic tokens from `globals.css` so it stays aligned with the Vijayanth palette:
 * ivory surface (`bg-background`), forest green success accent (`text-primary`),
 * deep green text (`text-foreground`), sand beige border (`border-secondary`),
 * and destructive red error state (`text-destructive`).
 */
function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      closeButton
      expand={false}
      duration={4000}
      richColors={false}
      className="toaster group z-[100]"
      icons={{
        success: <CircleCheckIcon className="size-4 text-primary" />,
        info: <InfoIcon className="size-4 text-primary" />,
        warning: <TriangleAlertIcon className="size-4 text-electric" />,
        error: <OctagonXIcon className="size-4 text-destructive" />,
        loading: <Loader2Icon className="size-4 animate-spin text-primary" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "group toast rounded-xl border border-secondary bg-background text-foreground shadow-md font-sans text-sm px-4 py-3 gap-3",
          title: "font-medium text-foreground leading-snug",
          description: "text-xs text-muted-foreground leading-relaxed",
          success: "border-primary/25 bg-background text-foreground [&_[data-icon]]:text-primary",
          error: "border-destructive/30 bg-background text-destructive [&_[data-icon]]:text-destructive",
          warning: "border-electric/25 bg-background text-foreground [&_[data-icon]]:text-electric",
          info: "border-secondary bg-background text-foreground [&_[data-icon]]:text-primary",
          actionButton: "rounded-button bg-primary text-primary-foreground text-xs font-medium px-3 py-1.5",
          cancelButton: "rounded-button bg-secondary text-secondary-foreground text-xs font-medium px-3 py-1.5",
          closeButton: "border-secondary bg-background text-muted-foreground hover:text-foreground",
        },
      }}
      style={
        {
          "--normal-bg": "var(--background)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--secondary)",
          "--success-bg": "var(--background)",
          "--success-text": "var(--foreground)",
          "--success-border": "color-mix(in srgb, var(--primary) 25%, transparent)",
          "--error-bg": "var(--background)",
          "--error-text": "var(--destructive)",
          "--error-border": "color-mix(in srgb, var(--destructive) 30%, transparent)",
          "--info-bg": "var(--background)",
          "--info-text": "var(--foreground)",
          "--info-border": "var(--secondary)",
          "--warning-bg": "var(--background)",
          "--warning-text": "var(--foreground)",
          "--warning-border": "color-mix(in srgb, var(--electric) 25%, transparent)",
          "--border-radius": "var(--radius-xl)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
}

export { Toaster };
