"use client";

import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ShareArticleButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Article link copied to clipboard.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy link. Please copy it from your browser address bar.");
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // User cancelled or native share unavailable; fall back silently.
      }
    }
    await handleCopy();
  };

  return (
    <div className="inline-flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => void handleCopy()}
        className="inline-flex items-center justify-center gap-2"
      >
        {copied ? (
          <Check aria-hidden className="h-4 w-4 shrink-0 text-primary" />
        ) : (
          <Link2 aria-hidden className="h-4 w-4 shrink-0" />
        )}
        <span>{copied ? "Copied" : "Copy Link"}</span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => void handleShare()}
        aria-label="Share article"
        className="inline-flex items-center justify-center gap-2 text-primary hover:bg-secondary/70"
      >
        <Share2 aria-hidden className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">Share</span>
      </Button>
    </div>
  );
}
