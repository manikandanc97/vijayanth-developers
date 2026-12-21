"use client";

import type { ReactNode } from "react";
import { CheckCircle2, Loader2, Save, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AdminStickyActionBarProps {
  /** Optional active section or article label displayed beside the status indicator. */
  label?: string;
  dirty: boolean;
  pending: boolean;
  status?: { tone: "success" | "error"; text: string } | null;
  saveLabel?: string;
  /** Optional custom icon for the primary Save button. Defaults to Save. */
  saveIcon?: ReactNode;
  cancelLabel?: string;
  /** When false, disables the primary Save button unless dirty (defaults to `pending || !dirty`). */
  allowSaveWhenClean?: boolean;
  onSave: () => void;
  /** Omit to hide the Cancel button. */
  onCancel?: () => void;
  className?: string;
}

/**
 * Single shared viewport-pinned action bar for EVERY `/admin/*` edit screen.
 * Uses fixed positioning aligned to the main panel (clearing the `lg:w-64` sidebar) so it
 * never scrolls up into the middle of the page regardless of form height or nesting.
 */
export function AdminStickyActionBar({
  label,
  dirty,
  pending,
  status,
  saveLabel = "Save Changes",
  saveIcon,
  cancelLabel = "Cancel",
  allowSaveWhenClean = false,
  onSave,
  onCancel,
  className,
}: AdminStickyActionBarProps) {
  return (
    <div
      className={cn(
        "fixed right-4 bottom-4 left-4 z-30 md:right-8 md:left-8 lg:left-[18rem]",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-secondary bg-background/95 px-5 py-3.5 shadow-sm backdrop-blur-md">
        <div className="min-w-0">
          {label ? (
            <p className="truncate text-sm font-medium text-foreground">{label}</p>
          ) : null}
          <p
            role="status"
            aria-live="polite"
            className="flex min-h-5 items-center gap-1.5 type-small"
          >
            {status?.tone === "error" ? (
              <>
                <TriangleAlert aria-hidden className="h-3.5 w-3.5 shrink-0 text-destructive" />
                <span className="truncate font-medium text-destructive">{status.text}</span>
              </>
            ) : status?.tone === "success" ? (
              <>
                <CheckCircle2 aria-hidden className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span className="truncate text-primary">{status.text}</span>
              </>
            ) : dirty ? (
              <span className="inline-flex items-center gap-2 font-medium text-electric">
                <span aria-hidden className="size-2 shrink-0 rounded-full bg-electric" />
                <span>Unsaved changes</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 text-primary/80">
                <span aria-hidden className="size-2 shrink-0 rounded-full bg-primary" />
                <span>All changes synced</span>
              </span>
            )}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {onCancel ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCancel}
              disabled={pending}
              className="inline-flex items-center justify-center gap-2"
            >
              <X aria-hidden className="h-4 w-4 shrink-0" />
              <span>{cancelLabel}</span>
            </Button>
          ) : null}

          <Button
            type="button"
            size="sm"
            onClick={onSave}
            disabled={pending || (!dirty && !allowSaveWhenClean)}
            aria-busy={pending || undefined}
            className="inline-flex items-center justify-center gap-2"
          >
            {pending ? (
              <Loader2 aria-hidden className="h-4 w-4 shrink-0 animate-spin" />
            ) : (
              saveIcon ?? <Save aria-hidden className="h-4 w-4 shrink-0" />
            )}
            <span>{pending ? "Saving…" : saveLabel}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
