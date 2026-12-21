"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";

export function LogoutButton({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    try {
      const response = await fetch("/api/admin/auth", { method: "DELETE" });
      if (!response.ok) {
        toast.error("Failed to sign out. Please try again.");
        setPending(false);
        setConfirmOpen(false);
        return;
      }
      setConfirmOpen(false);
      toast.success("Signed out.");
      router.replace("/admin/login");
      router.refresh();
    } catch {
      toast.error("Network error while signing out. Please try again.");
      setPending(false);
      setConfirmOpen(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="default"
        size="sm"
        onClick={() => setConfirmOpen(true)}
        disabled={pending}
        aria-label="Log out"
        className="inline-flex items-center justify-center gap-2"
      >
        {children}
      </Button>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Sign out of Vijayanth Content Studio?"
        description="You will need to sign in again to make changes to the live website."
        cancelLabel="Cancel"
        confirmLabel="Sign Out"
        variant="default"
        pending={pending}
        onConfirm={logout}
      />
    </>
  );
}
