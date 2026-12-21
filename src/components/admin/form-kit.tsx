"use client";

import { useEffect, useId, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldHint, Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn, moveItem } from "@/lib/utils";
import type { ActionResult } from "@/types/admin";
import type { ImageAsset } from "@/types/content";

/*
 * Admin form kit: small, accessible building blocks shared by every admin editor.
 * Editors keep one draft object in state, mutate copies through `update`, and save the whole
 * draft through a Server Action passed in from the page.
 */

export type SaveAction<T, R = unknown> = (input: T) => Promise<ActionResult<R>>;

/** Draft state + save lifecycle for an editor. */
export function useEditor<T, R = unknown>(initial: T, save: SaveAction<T, R>) {
  const router = useRouter();
  const [savedValue, setSavedValue] = useState(initial);
  const [value, setValue] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function update(mutate: (draft: T) => void) {
    setValue((previous) => {
      const next = structuredClone(previous);
      mutate(next);
      return next;
    });
    setDirty(true);
    setStatus(null);
  }

  function reset(options?: { silent?: boolean }) {
    const hadChanges = dirty;
    setValue(structuredClone(savedValue));
    setDirty(false);
    setStatus(null);
    if (hadChanges && !options?.silent) {
      toast.info("Unsaved changes discarded.");
    }
  }

  function clearStatus() {
    setStatus(null);
  }

  function submit(
    onSuccess?: (result: Extract<ActionResult<R>, { ok: true }>) => void,
    options?: { sectionLabel?: string; successMessage?: string }
  ) {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    const snapshot = structuredClone(value);

    startTransition(async () => {
      try {
        const result = await save(snapshot);
        if (result.ok) {
          setSavedValue(snapshot);
          setValue(snapshot);
          setDirty(false);
          const successMessage =
            options?.successMessage ??
            (options?.sectionLabel
              ? `${options.sectionLabel} saved and published.`
              : result.message);
          setStatus({ tone: "success", text: successMessage });
          toast.success(successMessage);
          onSuccess?.(result);
          router.refresh();
        } else {
          const errorMessage = result.error || "Failed to save changes.";
          setStatus({ tone: "error", text: errorMessage });
          toast.error(errorMessage);
        }
      } catch (error) {
        const message =
          error instanceof Error && error.message.trim().length > 0
            ? error.message.trim()
            : "Failed to save changes.";
        setStatus({ tone: "error", text: message });
        toast.error(message);
      } finally {
        inFlightRef.current = false;
      }
    });
  }

  return { value, update, dirty, pending, status, submit, reset, clearStatus };
}

/** Short unique id for new list items (server re-validates the format). */
export function newItemId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

// ---- Layout -----------------------------------------------------------------

export function FieldGrid({ children, columns = 2 }: { children: ReactNode; columns?: 2 | 3 }) {
  return <div className={cn("grid gap-5", columns === 2 ? "md:grid-cols-2" : "md:grid-cols-3")}>{children}</div>;
}

// ---- Fields -----------------------------------------------------------------

interface BaseFieldProps {
  label: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

function FieldShell({
  id,
  label,
  hint,
  required,
  className,
  children,
}: BaseFieldProps & { id: string; children: ReactNode }) {
  return (
    <div className={cn("grid content-start gap-2", className)}>
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-destructive" aria-hidden>*</span>}
      </Label>
      {children}
      {hint && <FieldHint id={`${id}-hint`}>{hint}</FieldHint>}
    </div>
  );
}

export function TextField({
  value,
  onChange,
  type = "text",
  placeholder,
  ...props
}: BaseFieldProps & {
  value: string | number | undefined;
  onChange: (value: string) => void;
  type?: "text" | "email" | "url" | "tel" | "number" | "date";
  placeholder?: string;
}) {
  const id = useId();
  return (
    <FieldShell id={id} {...props}>
      <Input
        id={id}
        type={type}
        value={value ?? ""}
        placeholder={placeholder}
        required={props.required}
        aria-describedby={props.hint ? `${id}-hint` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </FieldShell>
  );
}

export function TextAreaField({
  value,
  onChange,
  rows = 4,
  ...props
}: BaseFieldProps & { value: string | undefined; onChange: (value: string) => void; rows?: number }) {
  const id = useId();
  return (
    <FieldShell id={id} {...props}>
      <Textarea
        id={id}
        rows={rows}
        value={value ?? ""}
        required={props.required}
        className="min-h-0"
        aria-describedby={props.hint ? `${id}-hint` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </FieldShell>
  );
}

const EMPTY_SELECT_VALUE = "__empty__";

export function SelectField<T extends string>({
  value,
  onChange,
  options,
  emptyLabel,
  placeholder,
  disabled,
  ...props
}: BaseFieldProps & {
  value: T | undefined;
  onChange: (value: T | undefined) => void;
  options: readonly { value: T; label: string }[];
  /** When set, adds an empty option that maps to `undefined`. */
  emptyLabel?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const hasEmptyOption = emptyLabel !== undefined;
  const currentValue = value ?? (hasEmptyOption ? EMPTY_SELECT_VALUE : "");
  const selectedLabel = options.find((option) => option.value === value)?.label;
  const displayLabel = selectedLabel ?? (hasEmptyOption ? emptyLabel : placeholder ?? "Select…");

  return (
    <FieldShell id={id} {...props}>
      <Select
        value={currentValue}
        disabled={disabled}
        onValueChange={(nextValue) => {
          if (!nextValue || nextValue === EMPTY_SELECT_VALUE) {
            onChange(undefined);
            return;
          }
          onChange(nextValue as T);
        }}
      >
        <SelectTrigger
          id={id}
          aria-describedby={props.hint ? `${id}-hint` : undefined}
        >
          <SelectValue>{displayLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {hasEmptyOption && (
            <SelectItem value={EMPTY_SELECT_VALUE}>{emptyLabel}</SelectItem>
          )}
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldShell>
  );
}

// ---- Lists ------------------------------------------------------------------

/** Ordered list editor with add, remove and move up/down controls. */
export function RepeatableList<T>({
  label,
  items,
  onChange,
  createItem,
  renderItem,
  itemTitle,
  addLabel = "Add item",
  maxItems = 100,
  minItems = 0,
  emptyText = "Nothing here yet.",
}: {
  label: string;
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
  const move = (from: number, to: number) => {
    onChange(moveItem(items, from, to));
  };

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="type-label text-muted-foreground">
          {label} <span className="tabular-nums">({items.length})</span>
        </h3>
        <Button
          type="button"
          variant="outline"
          size="xs"
          disabled={items.length >= maxItems}
          className="inline-flex items-center justify-center gap-2"
          onClick={() => {
            onChange([...items, createItem()]);
            toast.success(`${label} item added.`);
          }}
        >
          <Plus aria-hidden className="h-4 w-4 shrink-0" /> {addLabel}
        </Button>
      </div>
      {items.length === 0 && (
        <p className="rounded-input border border-dashed border-border px-4 py-6 text-center type-small text-muted-foreground">
          {emptyText}
        </p>
      )}
      <ol className="grid gap-3">
        {items.map((item, index) => {
          const title = itemTitle?.(item, index) || `${label} ${index + 1}`;
          return (
            <li key={index} className="rounded-input border border-border bg-surface-raised p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="truncate text-sm font-medium text-foreground">
                  <span className="mr-2 text-electric tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  {title}
                </p>
                <div className="flex shrink-0 items-center gap-1">
                  <Button type="button" variant="ghost" size="icon-xs" aria-label={`Move ${title} up`} disabled={index === 0} onClick={() => move(index, index - 1)}>
                    <ArrowUp aria-hidden className="h-4 w-4 shrink-0" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon-xs" aria-label={`Move ${title} down`} disabled={index === items.length - 1} onClick={() => move(index, index + 1)}>
                    <ArrowDown aria-hidden className="h-4 w-4 shrink-0" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Remove ${title}`}
                    disabled={items.length <= minItems}
                    className="text-destructive hover:text-destructive"
                    onClick={() => {
                      onChange(items.filter((_, position) => position !== index));
                      toast.success(`${title} removed.`);
                    }}
                  >
                    <Trash2 aria-hidden className="h-4 w-4 shrink-0" />
                  </Button>
                </div>
              </div>
              <div className="grid gap-4">
                {renderItem(item, (next) => onChange(items.map((entry, position) => (position === index ? next : entry))), index)}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** One text input per line, reorderable. */
export function StringListField({
  label,
  items,
  onChange,
  addLabel = "Add line",
  multiline = false,
  maxItems,
}: {
  label: string;
  items: string[] | undefined;
  onChange: (items: string[]) => void;
  addLabel?: string;
  multiline?: boolean;
  maxItems?: number;
}) {
  return (
    <RepeatableList
      label={label}
      items={items ?? []}
      onChange={onChange}
      createItem={() => ""}
      addLabel={addLabel}
      maxItems={maxItems}
      itemTitle={(item) => item.slice(0, 60)}
      renderItem={(item, update, index) =>
        multiline ? (
          <TextAreaField label={`${label} ${index + 1}`} value={item} onChange={update} rows={3} />
        ) : (
          <TextField label={`${label} ${index + 1}`} value={item} onChange={update} />
        )
      }
    />
  );
}

export function emptyImage(): ImageAsset {
  return { src: "", alt: "", width: 1200, height: 900 };
}
