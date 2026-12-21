"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import type { ActionResult } from "@/types/admin";

/** Confirms via AlertDialog, then deletes a record through a Server Action. */
export function DeleteRecordButton({
  id,
  name,
  remove,
  redirectTo,
  compact = false,
}: {
  id: string;
  name: string;
  remove: (id: string) => Promise<ActionResult<unknown>>;
  redirectTo?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleConfirm() {
    if (pending) return;
    startTransition(async () => {
      try {
        const result = await remove(id);
        if (!result.ok) {
          setConfirmOpen(false);
          toast.error(result.error || `Failed to delete “${name}”.`);
          return;
        }
        setConfirmOpen(false);
        toast.success(result.message || `“${name}” deleted.`);
        if (redirectTo) router.push(redirectTo);
        router.refresh();
      } catch (error) {
        setConfirmOpen(false);
        const message =
          error instanceof Error && error.message.trim().length > 0
            ? error.message.trim()
            : `Failed to delete “${name}”. Please try again.`;
        toast.error(message);
      }
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size={compact ? "icon-sm" : "sm"}
        onClick={() => setConfirmOpen(true)}
        disabled={pending}
        aria-label={`Delete ${name}`}
        className={
          compact
            ? "text-destructive hover:bg-destructive/10 hover:text-destructive"
            : "inline-flex items-center justify-center gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
        }
      >
        {pending ? (
          <Loader2 aria-hidden className="h-4 w-4 shrink-0 animate-spin" />
        ) : (
          <Trash2 aria-hidden className="h-4 w-4 shrink-0" />
        )}
        {!compact && "Delete"}
      </Button>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Delete “${name}”?`}
        description="This removes it from the live website and cannot be undone."
        cancelLabel="Cancel"
        confirmLabel="Delete"
        variant="destructive"
        pending={pending}
        onConfirm={handleConfirm}
      />
    </>
  );
}
