"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function LogoutButton({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    try {
      const response = await fetch("/api/admin/auth", { method: "DELETE" });
      if (!response.ok) {
        toast.error("Failed to sign out. Please try again.");
        setPending(false);
        return;
      }
      toast.success("Signed out.");
      router.replace("/admin/login");
      router.refresh();
    } catch {
      toast.error("Network error while signing out. Please try again.");
      setPending(false);
    }
  }

  return (
    <Button type="button" variant="default" size="sm" onClick={logout} disabled={pending} aria-label="Log out">
      {children}
    </Button>
  );
}
