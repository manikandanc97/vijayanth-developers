"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/types/admin";

/** Confirms, then deletes a record through a Server Action. */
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
  const [pending, startTransition] = useTransition();

  function onClick() {
    if (pending) return;
    if (!window.confirm(`Delete “${name}”? This removes it from the live website and cannot be undone.`)) return;
    startTransition(async () => {
      try {
        const result = await remove(id);
        if (!result.ok) {
          toast.error(result.error || `Failed to delete “${name}”.`);
          return;
        }
        toast.success(result.message || `“${name}” deleted.`);
        if (redirectTo) router.push(redirectTo);
        router.refresh();
      } catch (error) {
        const message =
          error instanceof Error && error.message.trim().length > 0
            ? error.message.trim()
            : `Failed to delete “${name}”. Please try again.`;
        toast.error(message);
      }
    });
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size={compact ? "icon-sm" : "sm"}
      onClick={onClick}
      disabled={pending}
      aria-label={`Delete ${name}`}
      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
    >
      {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : <Trash2 aria-hidden />}
      {!compact && "Delete"}
    </Button>
  );
}
