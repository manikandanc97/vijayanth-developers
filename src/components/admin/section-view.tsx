"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight, ImageOff } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { isPreviewableImageSrc } from "@/components/admin/image-src";
import { cn } from "@/lib/utils";
import type { ActionLink, ImageAsset } from "@/types/content";

/** Responsive grid for read-only view fields. */
export function ViewGrid({ children, columns = 2 }: { children: ReactNode; columns?: 2 | 3 }) {
  return (
    <div
      className={cn(
        "grid gap-x-8 gap-y-5",
        columns === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
      )}
    >
      {children}
    </div>
  );
}

/** Calm, borderless label + value pair for View Mode. */
export function ViewField({
  label,
  value,
  as = "text",
  empty = "Not set",
  className,
}: {
  label: string;
  value: string | number | undefined | null;
  as?: "text" | "heading" | "accent" | "body" | "mono";
  empty?: string;
  className?: string;
}) {
  const stringValue = value === undefined || value === null ? "" : String(value).trim();
  const isEmpty = stringValue.length === 0;

  return (
    <div className={cn("min-w-0 grid content-start gap-1.5", className)}>
      <p className="type-label text-primary/55">{label}</p>
      {isEmpty ? (
        <p className="text-sm italic text-foreground/40">{empty}</p>
      ) : as === "heading" ? (
        <p className="font-heading text-xl font-semibold leading-snug text-foreground md:text-2xl">
          {stringValue}
        </p>
      ) : as === "accent" ? (
        <p className="font-heading text-xl italic leading-snug text-primary md:text-2xl">
          {stringValue}
        </p>
      ) : as === "body" ? (
        <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/85">
          {stringValue}
        </p>
      ) : as === "mono" ? (
        <p className="break-all font-mono text-xs text-primary/85">{stringValue}</p>
      ) : (
        <p className="text-sm font-medium text-foreground">{stringValue}</p>
      )}
    </div>
  );
}

/** Subtle hairline divider for grouping related read-only blocks. */
export function ViewDivider({ title, description }: { title?: string; description?: string }) {
  return (
    <div className={cn("grid gap-5", !title && "gap-2")}>
      <Separator className="bg-primary/10" />
      {(title || description) && (
        <div>
          {title && <h3 className="font-heading text-lg font-semibold text-foreground">{title}</h3>}
          {description && <p className="mt-1 type-small text-foreground/60">{description}</p>}
        </div>
      )}
    </div>
  );
}

/** Clean read-only link pill showing CTA label and destination path/URL. */
export function ViewLinkPill({
  label,
  action,
  empty = "No link set",
}: {
  label: string;
  action: ActionLink | undefined;
  empty?: string;
}) {
  const hasLabel = Boolean(action?.label?.trim());
  const hasHref = Boolean(action?.href?.trim());

  return (
    <div className="grid content-start gap-2">
      <p className="type-label text-primary/55">{label}</p>
      {hasLabel || hasHref ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-secondary px-3.5 py-1.5 text-sm font-medium text-primary">
            <span className="truncate">{action?.label?.trim() || "Untitled"}</span>
            {action?.href?.trim() && (
              <span className="truncate text-xs font-normal text-primary/65">
                {action.href}
              </span>
            )}
            <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-electric" />
          </span>
        </div>
      ) : (
        <p className="text-sm italic text-foreground/40">{empty}</p>
      )}
    </div>
  );
}

/** Read-only status pill for boolean toggle fields. */
export function ViewStatusPill({
  label,
  checked,
  onLabel = "Enabled",
  offLabel = "Disabled",
}: {
  label: string;
  checked: boolean | undefined;
  onLabel?: string;
  offLabel?: string;
}) {
  return (
    <div className="grid content-start gap-2">
      <p className="type-label text-primary/55">{label}</p>
      <div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
            checked ? "bg-primary/10 text-primary" : "bg-secondary/80 text-foreground/65"
          )}
        >
          <span
            aria-hidden
            className={cn(
              "size-1.5 rounded-full",
              checked ? "bg-primary" : "bg-foreground/35"
            )}
          />
          {checked ? onLabel : offLabel}
        </span>
      </div>
    </div>
  );
}

/** Clean read-only image preview thumbnail with path, alt text, and dimensions. */
export function ViewImage({ label = "Image", value }: { label?: string; value: ImageAsset }) {
  const canPreview = isPreviewableImageSrc(value.src);

  return (
    <div className="grid gap-3 border-t border-primary/10 pt-5">
      <p className="type-label text-primary/55">{label}</p>
      <div className="grid gap-5 md:grid-cols-[11rem_1fr] md:items-start">
        <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-secondary/70">
          {canPreview ? (
            <Image src={value.src} alt={value.alt || ""} fill sizes="176px" className="object-cover" />
          ) : (
            <span className="flex size-full items-center justify-center text-primary/35">
              <ImageOff aria-hidden className="size-6" />
            </span>
          )}
        </div>
        <div className="grid gap-3">
          <ViewField label="Path" value={value.src} as="mono" />
          <ViewField label="Alt text" value={value.alt} />
          {(value.width || value.height) && (
            <ViewField
              label="Dimensions"
              value={`${value.width || "—"} × ${value.height || "—"} px`}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/** Clean pill list for string arrays (locations, bullets, etc.). */
export function ViewPillList({
  label,
  items,
  empty = "None added",
}: {
  label: string;
  items: string[] | undefined;
  empty?: string;
}) {
  const clean = (items ?? []).filter((item) => item.trim().length > 0);
  return (
    <div className="grid content-start gap-2.5">
      <p className="type-label text-primary/55">{label}</p>
      {clean.length === 0 ? (
        <p className="text-sm italic text-foreground/40">{empty}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {clean.map((item, index) => (
            <span
              key={index}
              className="rounded-full bg-secondary/85 px-3.5 py-1.5 text-sm font-medium text-primary"
            >
              {item}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** Clean vertical bulleted list for multi-line string arrays (paragraphs, bullets). */
export function ViewStringList({
  label,
  items,
  empty = "None added",
}: {
  label: string;
  items: string[] | undefined;
  empty?: string;
}) {
  const clean = (items ?? []).filter((item) => item.trim().length > 0);
  return (
    <div className="grid content-start gap-2.5">
      <p className="type-label text-primary/55">{label}</p>
      {clean.length === 0 ? (
        <p className="text-sm italic text-foreground/40">{empty}</p>
      ) : (
        <ul className="grid gap-2.5">
          {clean.map((item, index) => (
            <li key={index} className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/85">
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-electric" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Horizontal pill switcher for browsing repeatable items in View Mode
 * (`Slide 01`, `Slide 02`, `Slide 03`) with NO add, reorder, or delete controls.
 */
export function ViewItemSwitcher<T>({
  itemLabel,
  items,
  renderItem,
  itemTitle,
  emptyText = "No items added yet.",
}: {
  itemLabel: string;
  items: T[];
  renderItem: (item: NoInfer<T>, index: number) => ReactNode;
  itemTitle?: (item: NoInfer<T>, index: number) => string;
  emptyText?: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const safeIndex = items.length === 0 ? 0 : Math.min(selectedIndex, items.length - 1);
  const activeItem = items[safeIndex];
  const activeTitle = activeItem
    ? itemTitle?.(activeItem, safeIndex)?.trim() ||
      `${itemLabel} ${String(safeIndex + 1).padStart(2, "0")}`
    : "";

  return (
    <div className="grid gap-5">
      <div
        role="tablist"
        aria-label={`${itemLabel} items`}
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {items.map((_, index) => {
          const isSelected = index === safeIndex;
          return (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedIndex(index)}
              className={cn(
                "shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap tabular-nums transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isSelected
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/70 text-primary/85 hover:bg-secondary"
              )}
            >
              {itemLabel} {String(index + 1).padStart(2, "0")}
            </button>
          );
        })}
      </div>

      {items.length === 0 ? (
        <p className="border-t border-primary/10 py-8 text-center type-small text-foreground/55">
          {emptyText}
        </p>
      ) : (
        <div role="tabpanel" className="grid gap-5 border-t border-primary/10 pt-5">
          <p className="flex items-center gap-2 text-sm font-medium text-foreground">
            <span className="font-semibold text-electric tabular-nums">
              {String(safeIndex + 1).padStart(2, "0")}
            </span>
            <span className="truncate">{activeTitle}</span>
          </p>
          <div className="grid gap-5">{renderItem(activeItem, safeIndex)}</div>
        </div>
      )}
    </div>
  );
}
