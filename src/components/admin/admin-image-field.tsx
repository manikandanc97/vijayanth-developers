"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import { ImageOff, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { isPreviewableImageSrc } from "@/components/admin/image-src";
import type { ImageAsset } from "@/types/content";

/*
 * Client-friendly Supabase Storage image uploader + preview field for `/admin` Edit Mode.
 * Manages `src`, `width`, and `height` automatically in state; exposes only upload + alt text.
 */

function measureImageDimensions(file: File): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const dims =
        img.naturalWidth > 0 && img.naturalHeight > 0
          ? { width: img.naturalWidth, height: img.naturalHeight }
          : null;
      URL.revokeObjectURL(objectUrl);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
    img.src = objectUrl;
  });
}

export function AdminImageField({
  label,
  value,
  onChange,
  folder = "uploads",
  compact = false,
}: {
  label?: string;
  value: ImageAsset;
  onChange: (value: ImageAsset) => void;
  folder?: string;
  /** @deprecated Dimensions are captured automatically on upload. */
  showDimensions?: boolean;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const altId = useId();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const canPreview = isPreviewableImageSrc(value.src);
  const set = (patch: Partial<ImageAsset>) => onChange({ ...value, ...patch });

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      const message = "Only JPG, PNG, and WebP images are allowed.";
      setError(message);
      toast.error(message);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      const message = "Image must be 5 MB or smaller.";
      setError(message);
      toast.error(message);
      return;
    }

    setError(null);
    setUploadNotice(null);
    setUploading(true);
    const toastId = toast.loading("Uploading image…");

    try {
      const dimsPromise = measureImageDimensions(file);
      const body = new FormData();
      body.append("file", file);
      body.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });

      const json = (await res.json().catch(() => null)) as
        | { ok: true; data: { url: string } }
        | { ok: false; error: string }
        | null;

      if (!res.ok || !json || !json.ok) {
        const message = (json && !json.ok && json.error) || `Upload failed (${res.status}).`;
        setError(message);
        toast.error(message, { id: toastId });
        return;
      }

      const dims = await dimsPromise;
      set({
        src: json.data.url,
        ...(dims ? { width: dims.width, height: dims.height } : {}),
      });
      setUploadNotice("Image uploaded. Save the section to publish.");
      toast.success("Image uploaded successfully.", { id: toastId });
    } catch {
      const message = "Network error while uploading image.";
      setError(message);
      toast.error(message, { id: toastId });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      className={cn(
        "grid gap-5 border-t border-border/60 pt-4 first:border-t-0 first:pt-0",
        compact ? "md:grid-cols-[8rem_1fr]" : "md:grid-cols-[10rem_1fr]"
      )}
    >
      <div className="grid content-start gap-2.5">
        {label && <p className="type-label text-muted-foreground">{label}</p>}
        <div
          className={cn(
            "relative aspect-4/3 overflow-hidden rounded-image border border-border bg-secondary",
            compact ? "w-full md:w-32" : "w-full md:w-40"
          )}
        >
          {canPreview ? (
            <Image src={value.src} alt={value.alt || ""} fill sizes="160px" className="object-cover" />
          ) : (
            <span className="flex size-full items-center justify-center text-muted-foreground">
              <ImageOff aria-hidden className="size-6" />
            </span>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={handleFileChange}
          aria-label={`Upload image${label ? ` for ${label}` : ""}`}
        />
        <Button
          type="button"
          variant="outline"
          size="xs"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex w-full items-center justify-center gap-2"
        >
          {uploading ? (
            <Loader2 aria-hidden className="h-4 w-4 shrink-0 animate-spin" />
          ) : (
            <Upload aria-hidden className="h-4 w-4 shrink-0" />
          )}
          {uploading ? "Uploading…" : "Upload New Image"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">JPG, PNG, or WebP · Max 5 MB</p>
      </div>

      <div className="grid content-start gap-3">
        <div className="grid content-start gap-2">
          <label htmlFor={altId} className="text-sm font-medium text-foreground">
            Image Description (Alt text) <span aria-hidden className="text-destructive">*</span>
          </label>
          <input
            id={altId}
            type="text"
            value={value.alt}
            required
            placeholder="Describe what is shown in this image"
            onChange={(event) => set({ alt: event.target.value })}
            className="flex h-12 w-full rounded-input border border-border bg-background px-3.5 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
          <p className="text-xs text-muted-foreground">
            Helps with SEO and accessibility. Image dimensions are detected automatically on upload.
          </p>
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-destructive">
            {error}
          </p>
        )}
        {uploadNotice && (
          <p role="status" className="text-xs font-medium text-primary">
            {uploadNotice}
          </p>
        )}
      </div>
    </div>
  );
}
