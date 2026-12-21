"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError, Label } from "@/components/ui/label";

export function AdminLoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: form.get("username"), password: form.get("password") }),
      });
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) {
        const message = result.error ?? "Invalid credentials. Please try again.";
        setError(message);
        toast.error(message);
        setPending(false);
        return;
      }
      toast.success("Signed in successfully.");
      router.replace("/admin");
      router.refresh();
    } catch {
      const message = "Network error. Please try again.";
      setError(message);
      toast.error(message);
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="admin-username">Username</Label>
        <Input
          id="admin-username"
          name="username"
          placeholder="Enter your username"
          autoComplete="username"
          required
          aria-invalid={Boolean(error)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="admin-password">Password</Label>
        <Input
          id="admin-password"
          name="password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "admin-login-error" : undefined}
        />
      </div>
      {error && <FieldError id="admin-login-error">{error}</FieldError>}
      <Button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2"
      >
        {pending ? (
          <Loader2 aria-hidden className="h-4 w-4 shrink-0 animate-spin" />
        ) : (
          <LogIn aria-hidden className="h-4 w-4 shrink-0" />
        )}
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
