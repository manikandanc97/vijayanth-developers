"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AdminStickyActionBar } from "@/components/admin/admin-sticky-action-bar";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { AdminImageField } from "@/components/admin/lazy-admin-image-field";
import { useUnsavedChangesGuard } from "@/components/admin/unsaved-changes-context";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types/content";

export interface EditorSectionMeta {
  id: string;
  label: string;
  description: string;
  /** Optional subtle count badge (e.g. number of slides or items). */
  count?: number;
}

/**
 * Reusable two-pane editorial layout for CMS editors.
 * Default state: calm Read-Only View Mode with a single "Edit Section" button.
 * Active state: Edit Mode with form inputs, "Editing" pill, and sticky Cancel / Save Changes bar.
 */
export function SectionEditorShell({
  sections,
  activeId,
  onSelect,
  dirty,
  pending,
  status,
  onSave,
  onCancel,
  onClearStatus,
  saveLabel = "Save Changes",
  defaultEditing = false,
  hideEditButton = false,
  headerExtra,
  view,
  children,
}: {
  sections: readonly EditorSectionMeta[];
  activeId: string;
  onSelect: (id: string) => void;
  dirty: boolean;
  pending: boolean;
  status: { tone: "success" | "error"; text: string } | null;
  onSave: (onSuccess?: () => void, sectionLabel?: string) => void;
  /** Discards unsaved changes when cancelling or switching away from a dirty section. */
  onCancel?: () => void;
  /** Clears transient saved/error status banners when entering Edit Mode or switching sections. */
  onClearStatus?: () => void;
  saveLabel?: string;
  /** Set true only when creating a brand-new record (e.g. new Project or Blog article). */
  defaultEditing?: boolean;
  /** Hide the shell's "Edit Section" button when a section manages its own View/Edit toggle. */
  hideEditButton?: boolean;
  /** Optional content rendered above the two-pane grid (e.g. service switcher pills). */
  headerExtra?: ReactNode;
  /** Read-only view content rendered when not editing. */
  view?: ReactNode;
  children: ReactNode;
}) {
  const [editing, setEditing] = useState(defaultEditing);
  const [pendingAction, setPendingAction] = useState<
    { type: "cancel" } | { type: "switch"; id: string } | null
  >(null);
  const guard = useUnsavedChangesGuard();
  const activeSection = sections.find((section) => section.id === activeId) ?? sections[0];
  const isEditing = hideEditButton ? false : view ? editing : true;

  useEffect(() => {
    if (!guard) return;
    guard.setDirtyState(isEditing && dirty, onCancel);
    return () => {
      guard.setDirtyState(false);
    };
  }, [guard, isEditing, dirty, onCancel]);

  const handleSelectSection = (id: string) => {
    if (id === activeSection.id) return;
    if (isEditing && dirty) {
      setPendingAction({ type: "switch", id });
      return;
    }
    onClearStatus?.();
    if (!defaultEditing) {
      setEditing(false);
    }
    onSelect(id);
  };

  const handleEnterEdit = () => {
    onClearStatus?.();
    setEditing(true);
  };

  const handleCancel = () => {
    if (dirty) {
      setPendingAction({ type: "cancel" });
      return;
    }
    onCancel?.();
    if (!defaultEditing) {
      setEditing(false);
    }
  };

  const handleConfirmDiscard = () => {
    const action = pendingAction;
    setPendingAction(null);
    onCancel?.();
    if (!defaultEditing) {
      setEditing(false);
    }
    if (action?.type === "switch") {
      onSelect(action.id);
    }
  };

  const handleSave = () => {
    if (pending) return;
    onSave(() => {
      if (!defaultEditing) {
        setEditing(false);
      }
    }, activeSection.label);
  };

  return (
    <>
      <div className="flex flex-1 flex-col">
        {headerExtra && <div className="mb-5">{headerExtra}</div>}

        <div className={cn("flex flex-1 flex-col gap-5 lg:flex-row lg:items-start lg:gap-8", isEditing ? "pb-24" : "pb-8")}>
          {/* Left pane: sticky section navigation */}
          <aside className="lg:sticky lg:top-24 lg:w-60 lg:shrink-0 lg:self-start">
            <nav aria-label="Page sections">
              <p className="mb-2.5 hidden px-3 type-label text-[#1F4430]/55 lg:block">Sections</p>
              <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
                {sections.map((section) => {
                  const isActive = section.id === activeSection.id;
                  return (
                    <li key={section.id} className="shrink-0 lg:shrink">
                      <button
                        type="button"
                        aria-current={isActive ? "true" : undefined}
                        onClick={() => handleSelectSection(section.id)}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-2.5 rounded-button px-4 py-2.5 text-left text-sm font-medium whitespace-nowrap transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                          isActive
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : "text-foreground/75 hover:bg-secondary/75 hover:text-primary"
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "size-1.5 shrink-0 rounded-full transition-colors",
                            isActive ? "bg-secondary" : "bg-primary/25"
                          )}
                        />
                        <span className="flex-1 truncate">{section.label}</span>
                        {typeof section.count === "number" && (
                          <span
                            className={cn(
                              "text-xs tabular-nums",
                              isActive ? "text-primary-foreground/75" : "text-muted-foreground"
                            )}
                          >
                            {section.count}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          {/* Right pane: single calm editorial canvas */}
          <div className="min-w-0 flex-1 rounded-2xl border border-[#1F4430]/10 bg-[#FAF6EE] p-6 md:p-8">
            <header className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[#1F4430]/10 pb-5">
              <div className="min-w-0">
                <h2 className="font-heading text-2xl font-semibold text-[#16261C] md:text-[1.75rem]">
                  {activeSection.label}
                </h2>
                <p className="mt-1 type-small text-[#16261C]/65">{activeSection.description}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                {!isEditing && status?.tone === "success" && (
                  <span
                    role="status"
                    aria-live="polite"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1F4430]/10 px-3 py-1 text-xs font-medium text-[#1F4430]"
                  >
                    <CheckCircle2 aria-hidden className="size-3.5 shrink-0" />
                    {status.text}
                  </span>
                )}

                {!isEditing && view && !hideEditButton && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleEnterEdit}
                    className="inline-flex items-center justify-center gap-2"
                  >
                    <Pencil aria-hidden className="h-4 w-4 shrink-0" />
                    Edit Section
                  </Button>
                )}

                {isEditing && !defaultEditing && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6A2BE0]/10 px-3 py-1 text-xs font-medium text-[#6A2BE0]">
                    <span aria-hidden className="size-1.5 rounded-full bg-[#6A2BE0]" />
                    Editing
                  </span>
                )}
              </div>
            </header>

            <div className="grid min-w-0 gap-6">{isEditing ? children : view}</div>
          </div>
        </div>

        {/* Shared viewport-pinned bottom action bar — visible only in Edit Mode */}
        {isEditing && (
          <AdminStickyActionBar
            label={activeSection.label}
            dirty={dirty}
            pending={pending}
            status={status}
            saveLabel={saveLabel}
            allowSaveWhenClean={defaultEditing}
            onSave={handleSave}
            onCancel={!defaultEditing ? handleCancel : undefined}
          />
        )}
      </div>

      <ConfirmDialog
        open={pendingAction !== null}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null);
        }}
        title="Discard unsaved changes?"
        description="You have unsaved edits in this section. Discard them and continue?"
        cancelLabel="Keep Editing"
        confirmLabel="Discard"
        variant="destructive"
        onConfirm={handleConfirmDiscard}
      />
    </>
  );
}

/** Clean hairline divider for grouping related fields inside the editorial canvas. */
export function CanvasDivider({ title, description }: { title?: string; description?: string }) {
  return (
    <div className={cn("border-t border-[#1F4430]/10 pt-6", !title && "pt-2")}>
      {title && <h3 className="font-heading text-lg font-semibold text-[#16261C]">{title}</h3>}
      {description && <p className="mt-1 type-small text-[#16261C]/60">{description}</p>}
    </div>
  );
}

/**
 * Horizontal pill tab editor for repeatable items (Hero Slides, Values, Stats, etc.).
 * Displays ONE item at a time directly on the calm editorial canvas — no nested bordered boxes.
 */
export function TabbedRepeatableEditor<T>({
  itemLabel,
  items,
  onChange,
  createItem,
  renderItem,
  itemTitle,
  addLabel,
  maxItems = 100,
  minItems = 0,
  emptyText = "No items yet. Click Add to create one.",
}: {
  /** Singular noun used in pills, e.g. "Slide", "Value", "Stat", "Card". */
  itemLabel: string;
  items: T[];
  onChange: (items: NoInfer<T>[]) => void;
  createItem: () => NoInfer<T>;
  renderItem: (item: NoInfer<T>, update: (next: NoInfer<T>) => void, index: number) => ReactNode;
  itemTitle?: (item: NoInfer<T>, index: number) => string;
  addLabel?: string;
  maxItems?: number;
  minItems?: number;
  emptyText?: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const safeIndex = items.length === 0 ? 0 : Math.min(selectedIndex, items.length - 1);
  const activeItem = items[safeIndex];

  const addItem = () => {
    const next = [...items, createItem()];
    onChange(next);
    setSelectedIndex(next.length - 1);
    toast.success(`${itemLabel} added.`);
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
    setSelectedIndex(to);
  };

  const removeItem = (index: number) => {
    if (items.length <= minItems) return;
    const next = items.filter((_, pos) => pos !== index);
    onChange(next);
    setSelectedIndex(Math.max(0, Math.min(safeIndex, next.length - 1)));
    toast.success(`${itemLabel} removed.`);
  };

  const activeTitle = activeItem
    ? itemTitle?.(activeItem, safeIndex)?.trim() || `${itemLabel} ${String(safeIndex + 1).padStart(2, "0")}`
    : "";

  return (
    <div className="grid gap-5">
      {/* Horizontal pill tab bar */}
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
                "shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap tabular-nums transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A2BE0]",
                isSelected
                  ? "bg-[#1F4430] text-[#FAF6EE]"
                  : "bg-[#EEE5D3]/70 text-[#1F4430]/85 hover:bg-[#EEE5D3]"
              )}
            >
              {itemLabel} {String(index + 1).padStart(2, "0")}
            </button>
          );
        })}

        {items.length < maxItems && (
          <button
            type="button"
            onClick={addItem}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-[#1F4430]/30 px-3.5 py-1.5 text-sm font-medium text-[#1F4430] whitespace-nowrap transition-colors hover:border-[#1F4430] hover:bg-[#EEE5D3]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A2BE0]"
          >
            <Plus aria-hidden className="h-4 w-4 shrink-0" />
            {addLabel ?? `Add ${itemLabel}`}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="border-t border-[#1F4430]/10 py-8 text-center type-small text-[#16261C]/60">
          {emptyText}
        </p>
      ) : (
        <div role="tabpanel" className="grid gap-5 border-t border-[#1F4430]/10 pt-5">
          {/* Compact reorder & delete toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="min-w-0 truncate text-sm font-medium text-[#16261C]">
              <span className="mr-2 font-semibold text-[#6A2BE0] tabular-nums">
                {String(safeIndex + 1).padStart(2, "0")}
              </span>
              {activeTitle}
            </p>
            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`Move ${activeTitle} up`}
                disabled={safeIndex === 0}
                onClick={() => moveItem(safeIndex, safeIndex - 1)}
              >
                <ArrowUp aria-hidden className="h-4 w-4 shrink-0" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`Move ${activeTitle} down`}
                disabled={safeIndex === items.length - 1}
                onClick={() => moveItem(safeIndex, safeIndex + 1)}
              >
                <ArrowDown aria-hidden className="h-4 w-4 shrink-0" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`Delete ${activeTitle}`}
                disabled={items.length <= minItems}
                onClick={() => setConfirmDeleteOpen(true)}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 aria-hidden className="h-4 w-4 shrink-0" />
              </Button>
            </div>
          </div>

          <div className="grid gap-5">
            {renderItem(
              activeItem,
              (next) => onChange(items.map((entry, pos) => (pos === safeIndex ? next : entry))),
              safeIndex
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title={`Delete '${activeTitle}'?`}
        description="This removes it from the live website once saved."
        cancelLabel="Cancel"
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          removeItem(safeIndex);
        }}
      />
    </div>
  );
}

/** Flat image field without a nested bordered card wrapper (supports Supabase Storage upload). */
export function FlatImageField({
  label = "Image",
  value,
  onChange,
  folder = "uploads",
}: {
  label?: string;
  value: ImageAsset;
  onChange: (value: ImageAsset) => void;
  folder?: string;
}) {
  return (
    <div className="border-t border-[#1F4430]/10 pt-5">
      <AdminImageField label={label} value={value} onChange={onChange} folder={folder} />
    </div>
  );
}

/** Flat toggle switch without a nested bordered card wrapper. */
export function FlatToggleField({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean | undefined;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 border-t border-[#1F4430]/10 pt-4">
      <div>
        <label htmlFor={id} className="text-sm font-medium text-[#16261C]">
          {label}
        </label>
        {description && <p className="type-small text-[#16261C]/60">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={Boolean(checked)}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A2BE0]",
          checked ? "border-[#1F4430] bg-[#1F4430]" : "border-[#1F4430]/25 bg-[#EEE5D3]"
        )}
      >
        <span
          aria-hidden
          className={cn(
            "inline-block size-4 rounded-full bg-white shadow-sm transition-transform duration-(--duration-fast)",
            checked ? "translate-x-6" : "translate-x-1"
          )}
        />
      </button>
    </div>
  );
}
