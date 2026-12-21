"use client";

import { useState, useTransition } from "react";
import { AlertCircle, Eye, EyeOff, KeyRound, Loader2, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ViewDivider, ViewField, ViewGrid } from "@/components/admin/section-view";
import type { ActionResult, AdminCredentialsInfo } from "@/types/admin";

function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  required,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="ml-0.5 text-destructive">*</span>}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          className="pr-11"
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          {visible ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        </button>
      </div>
      {hint && <p className="type-small text-muted-foreground">{hint}</p>}
    </div>
  );
}

function formatUpdatedAt(iso: string | null): string {
  if (!iso) return "Using server environment defaults";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AccountSecuritySection({
  initial,
  editing,
  onEnterEdit,
  onExitEdit,
  onUpdateCredentials,
}: {
  initial: AdminCredentialsInfo;
  editing: boolean;
  onEnterEdit: () => void;
  onExitEdit: () => void;
  onUpdateCredentials: (input: {
    currentPassword: string;
    username: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<ActionResult<{ username: string; updatedAt: string }>>;
}) {
  const [info, setInfo] = useState<AdminCredentialsInfo>(initial);
  const [currentPassword, setCurrentPassword] = useState("");
  const [username, setUsername] = useState(initial.username);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const handleOpenEdit = () => {
    setError(null);
    setCurrentPassword("");
    setUsername(info.username);
    setNewPassword("");
    setConfirmPassword("");
    onEnterEdit();
  };

  const handleCancel = () => {
    setError(null);
    setCurrentPassword("");
    setUsername(info.username);
    setNewPassword("");
    setConfirmPassword("");
    onExitEdit();
  };

  const validateAndConfirm = () => {
    setError(null);
    const trimmedUser = username.trim();
    if (!currentPassword) {
      setError("Enter your current password to verify this change.");
      return;
    }
    if (trimmedUser.length < 3 || trimmedUser.length > 60) {
      setError("Admin username must be between 3 and 60 characters.");
      return;
    }
    if (/\s/.test(trimmedUser)) {
      setError("Admin username cannot contain spaces.");
      return;
    }
    if (newPassword.length > 0 && newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmUpdate = () => {
    if (pending) return;
    startTransition(async () => {
      try {
        const result = await onUpdateCredentials({
          currentPassword,
          username: username.trim(),
          newPassword,
          confirmPassword,
        });
        if (!result.ok) {
          setConfirmOpen(false);
          setError(result.error);
          toast.error(result.error);
          return;
        }
        setConfirmOpen(false);
        setInfo({
          username: result.data?.username ?? username.trim(),
          updatedAt: result.data?.updatedAt ?? result.updatedAt,
          source: "supabase",
        });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setError(null);
        toast.success(result.message || "Admin credentials updated successfully.");
        onExitEdit();
      } catch (err) {
        setConfirmOpen(false);
        const message =
          err instanceof Error && err.message.trim().length > 0
            ? err.message.trim()
            : "Failed to update admin credentials.";
        setError(message);
        toast.error(message);
      }
    });
  };

  if (!editing) {
    return (
      <div className="grid gap-6">
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-secondary bg-secondary/35 px-4 py-3.5">
          <div className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ShieldCheck aria-hidden className="size-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">Protected Admin Account</p>
            <p className="type-small text-muted-foreground">
              {info.source === "supabase"
                ? "Credentials are scrypt-hashed and stored in an RLS-locked server-only table."
                : "Currently using environment defaults. Update credentials to store a salted scrypt hash in Supabase."}
            </p>
          </div>
        </div>

        <ViewGrid>
          <ViewField label="Current admin username" value={info.username} as="heading" />
          <ViewField label="Last updated" value={formatUpdatedAt(info.updatedAt)} />
        </ViewGrid>

        <ViewDivider />

        <div>
          <Button
            type="button"
            size="sm"
            onClick={handleOpenEdit}
            className="inline-flex items-center justify-center gap-2"
          >
            <KeyRound aria-hidden className="h-4 w-4 shrink-0" />
            Update Credentials
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-5">
        <PasswordInput
          id="admin-current-password"
          label="Current Password"
          value={currentPassword}
          onChange={setCurrentPassword}
          autoComplete="current-password"
          placeholder="Enter current password"
          required
        />

        <div className="grid gap-1.5 border-t border-primary/10 pt-5">
          <Label htmlFor="admin-username" className="text-sm font-medium text-foreground">
            Admin Username<span className="ml-0.5 text-destructive">*</span>
          </Label>
          <Input
            id="admin-username"
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            placeholder="admin"
            required
          />
          <p className="type-small text-muted-foreground">
            Minimum 3 characters, no spaces. You will stay signed in after updating.
          </p>
        </div>

        <div className="grid gap-5 border-t border-primary/10 pt-5 sm:grid-cols-2">
          <PasswordInput
            id="admin-new-password"
            label="New Password"
            value={newPassword}
            onChange={setNewPassword}
            autoComplete="new-password"
            placeholder="Leave blank to keep current"
            hint="Optional if only changing username. Min 8 characters recommended."
          />
          <PasswordInput
            id="admin-confirm-password"
            label="Confirm New Password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
            placeholder="Re-enter new password"
            hint="Must match your new password."
          />
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle aria-hidden className="size-4" />
          <AlertDescription className="font-medium">{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-primary/10 pt-5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCancel}
          disabled={pending}
          className="inline-flex items-center justify-center gap-2"
        >
          <X aria-hidden className="h-4 w-4 shrink-0" />
          Cancel
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={validateAndConfirm}
          disabled={pending}
          className="inline-flex items-center justify-center gap-2"
        >
          {pending ? (
            <Loader2 aria-hidden className="h-4 w-4 shrink-0 animate-spin" />
          ) : (
            <ShieldCheck aria-hidden className="h-4 w-4 shrink-0" />
          )}
          {pending ? "Updating…" : "Save Credentials"}
        </Button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Update admin credentials?"
        description={
          newPassword
            ? `Your login username will be set to "${username.trim()}" and your password will be updated immediately. You will remain signed in.`
            : `Your login username will be updated to "${username.trim()}". Your password will remain unchanged.`
        }
        cancelLabel="Cancel"
        confirmLabel="Update Credentials"
        variant="default"
        pending={pending}
        onConfirm={handleConfirmUpdate}
      />
    </div>
  );
}
