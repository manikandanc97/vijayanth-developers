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
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminStickyActionBar } from "@/components/admin/admin-sticky-action-bar";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { AdminImageField } from "@/components/admin/lazy-admin-image-field";
import { useUnsavedChangesGuard } from "@/components/admin/unsaved-changes-context";
import { cn, moveItem as reorderItems } from "@/lib/utils";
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
              <p className="mb-2.5 hidden px-3 type-label text-primary/55 lg:block">Sections</p>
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
          <div className="min-w-0 flex-1 rounded-2xl border border-primary/10 bg-background p-6 md:p-8">
            <header className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-primary/10 pb-5">
              <div className="min-w-0">
                <h2 className="font-heading text-2xl font-semibold text-foreground md:text-[1.75rem]">
                  {activeSection.label}
                </h2>
                <p className="mt-1 type-small text-foreground/65">{activeSection.description}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                {!isEditing && status?.tone === "success" && (
                  <span
                    role="status"
                    aria-live="polite"
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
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
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-electric/10 px-3 py-1 text-xs font-medium text-electric">
                    <span aria-hidden className="size-1.5 rounded-full bg-electric" />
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
    <div className={cn("grid gap-5", title ? "pt-1" : "pt-0")}>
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
    onChange(reorderItems(items, from, to));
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
      <Tabs
        value={String(safeIndex)}
        onValueChange={(nextValue) => {
          const parsed = Number(nextValue);
          if (!Number.isNaN(parsed)) setSelectedIndex(parsed);
        }}
        className="gap-0"
      >
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <TabsList
            aria-label={`${itemLabel} items`}
            className="h-auto w-auto justify-start gap-2 rounded-none bg-transparent p-0"
          >
            {items.map((_, index) => {
              const isSelected = index === safeIndex;
              return (
                <TabsTrigger
                  key={index}
                  value={String(index)}
                  className={cn(
                    "h-auto flex-none shrink-0 cursor-pointer rounded-full border-0 px-3.5 py-1.5 text-sm font-medium whitespace-nowrap tabular-nums shadow-none transition-colors duration-(--duration-fast) after:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-0 data-active:shadow-none",
                    isSelected
                      ? "bg-primary text-primary-foreground data-active:bg-primary data-active:text-primary-foreground hover:text-primary-foreground"
                      : "bg-secondary/70 text-primary/85 hover:bg-secondary hover:text-primary"
                  )}
                >
                  {itemLabel} {String(index + 1).padStart(2, "0")}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {items.length < maxItems && (
            <button
              type="button"
              onClick={addItem}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-primary/30 px-3.5 py-1.5 text-sm font-medium text-primary whitespace-nowrap transition-colors hover:border-primary hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Plus aria-hidden className="h-4 w-4 shrink-0" />
              {addLabel ?? `Add ${itemLabel}`}
            </button>
          )}
        </div>
      </Tabs>

      <Separator className="bg-primary/10" />

      {items.length === 0 ? (
        <p className="py-8 text-center type-small text-foreground/60">
          {emptyText}
        </p>
      ) : (
        <div role="tabpanel" className="grid gap-5">
          {/* Compact reorder & delete toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="min-w-0 truncate text-sm font-medium text-foreground">
              <span className="mr-2 font-semibold text-electric tabular-nums">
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
    <div className="grid gap-5">
      <Separator className="bg-primary/10" />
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
    <div className="grid gap-4">
      <Separator className="bg-primary/10" />
      <div className="flex items-center justify-between gap-4">
        <div>
          <label htmlFor={id} className="text-sm font-medium text-foreground">
            {label}
          </label>
          {description && <p className="type-small text-foreground/60">{description}</p>}
        </div>
        <Switch
          id={id}
          checked={Boolean(checked)}
          onCheckedChange={(nextChecked) => onChange(Boolean(nextChecked))}
          className="h-6 w-11 cursor-pointer border border-primary/25 data-checked:border-primary data-checked:bg-primary data-unchecked:bg-secondary [&_[data-slot=switch-thumb]]:size-4 [&_[data-slot=switch-thumb]]:bg-white [&_[data-slot=switch-thumb]]:shadow-sm [&_[data-slot=switch-thumb]]:data-checked:translate-x-5.5 [&_[data-slot=switch-thumb]]:data-unchecked:translate-x-0.5"
        />
      </div>
    </div>
  );
}
