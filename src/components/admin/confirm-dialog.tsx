"use client";

import type { ReactNode } from "react";
import {
  Check,
  Loader2,
  LogOut,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Optional custom icon for the confirm button. Defaults semantically by label/variant. */
  confirmIcon?: ReactNode;
  /** Optional custom icon for the cancel button. Defaults to X. */
  cancelIcon?: ReactNode;
  variant?: "default" | "destructive";
  pending?: boolean;
  onConfirm: () => void | Promise<void>;
}

function getDefaultConfirmIcon(label: string): ReactNode {
  const normalized = label.toLowerCase();
  if (normalized.includes("sign out") || normalized.includes("log out") || normalized.includes("logout")) {
    return <LogOut aria-hidden className="h-4 w-4 shrink-0" />;
  }
  if (normalized.includes("delete") || normalized.includes("remove")) {
    return <Trash2 aria-hidden className="h-4 w-4 shrink-0" />;
  }
  if (normalized.includes("discard")) {
    return <RotateCcw aria-hidden className="h-4 w-4 shrink-0" />;
  }
  if (
    normalized.includes("credential") ||
    normalized.includes("password") ||
    normalized.includes("security")
  ) {
    return <ShieldCheck aria-hidden className="h-4 w-4 shrink-0" />;
  }
  return <Check aria-hidden className="h-4 w-4 shrink-0" />;
}

/**
 * Reusable branded confirmation dialog built on shadcn/ui AlertDialog (Base UI).
 * Uses Vijayanth design tokens: #FAF6EE surface, #EEE5D3 border, rounded-xl,
 * Playfair Display heading, Raleway body copy.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  confirmIcon,
  cancelIcon,
  variant = "default",
  pending = false,
  onConfirm,
}: ConfirmDialogProps) {
  const isDestructive = variant === "destructive";
  const Icon = isDestructive ? TriangleAlert : ShieldAlert;
  const resolvedCancelIcon = cancelIcon ?? <X aria-hidden className="h-4 w-4 shrink-0" />;
  const resolvedConfirmIcon = confirmIcon ?? getDefaultConfirmIcon(confirmLabel);

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (pending) return;
        onOpenChange(nextOpen);
      }}
    >
      <AlertDialogContent
        className="w-[calc(100%-2rem)] max-w-md gap-5 rounded-xl border border-secondary bg-background p-6 text-foreground shadow-lg ring-1 ring-primary/10 sm:max-w-md"
      >
        <AlertDialogHeader className="place-items-start gap-2 text-left sm:place-items-start sm:text-left">
          <div
            className={cn(
              "mb-1 inline-flex size-10 items-center justify-center rounded-full",
              isDestructive
                ? "bg-destructive/10 text-destructive"
                : "bg-primary/10 text-primary"
            )}
          >
            <Icon aria-hidden className="size-5" />
          </div>
          <AlertDialogTitle className="font-heading text-xl font-semibold leading-snug text-foreground">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="font-sans text-sm leading-relaxed text-muted-foreground">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="-mx-6 -mb-6 flex-col-reverse gap-2.5 rounded-b-xl border-t border-secondary bg-secondary/40 px-6 py-4 sm:flex-row sm:justify-end">
          <AlertDialogCancel
            size="sm"
            variant="outline"
            disabled={pending}
            className="inline-flex w-full items-center justify-center gap-2 sm:w-auto"
          >
            {resolvedCancelIcon}
            <span>{cancelLabel}</span>
          </AlertDialogCancel>
          <AlertDialogAction
            size="sm"
            variant={isDestructive ? "destructive" : "default"}
            disabled={pending}
            aria-busy={pending || undefined}
            onClick={() => void onConfirm()}
            className="inline-flex w-full items-center justify-center gap-2 sm:w-auto"
          >
            {pending ? (
              <Loader2 aria-hidden className="h-4 w-4 shrink-0 animate-spin" />
            ) : (
              resolvedConfirmIcon
            )}
            <span>{pending ? "Processing…" : confirmLabel}</span>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
