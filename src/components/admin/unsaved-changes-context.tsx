"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";

interface UnsavedChangesContextValue {
  setDirtyState: (dirty: boolean, onDiscard?: () => void) => void;
  /** Checks dirty state; if dirty, opens ConfirmDialog before navigating to `href`. */
  requestNavigation: (href: string, afterNavigate?: () => void) => boolean;
}

const UnsavedChangesContext = createContext<UnsavedChangesContextValue | null>(null);

export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const dirtyRef = useRef(false);
  const onDiscardRef = useRef<(() => void) | undefined>(undefined);
  const [pendingNav, setPendingNav] = useState<{
    href: string;
    afterNavigate?: () => void;
  } | null>(null);

  const setDirtyState = useCallback((dirty: boolean, onDiscard?: () => void) => {
    dirtyRef.current = dirty;
    onDiscardRef.current = dirty ? onDiscard : undefined;
  }, []);

  const requestNavigation = useCallback((href: string, afterNavigate?: () => void) => {
    if (!dirtyRef.current) {
      afterNavigate?.();
      return true;
    }
    setPendingNav({ href, afterNavigate });
    return false;
  }, []);

  const handleConfirmDiscard = useCallback(() => {
    const target = pendingNav;
    dirtyRef.current = false;
    onDiscardRef.current?.();
    onDiscardRef.current = undefined;
    setPendingNav(null);
    if (target) {
      target.afterNavigate?.();
      router.push(target.href);
    }
  }, [pendingNav, router]);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  return (
    <UnsavedChangesContext.Provider value={{ setDirtyState, requestNavigation }}>
      {children}
      <ConfirmDialog
        open={pendingNav !== null}
        onOpenChange={(open) => {
          if (!open) setPendingNav(null);
        }}
        title="Discard unsaved changes?"
        description="You have unsaved edits in this section. If you leave now, your changes will be lost."
        cancelLabel="Keep Editing"
        confirmLabel="Discard"
        variant="destructive"
        onConfirm={handleConfirmDiscard}
      />
    </UnsavedChangesContext.Provider>
  );
}

export function useUnsavedChangesGuard() {
  return useContext(UnsavedChangesContext);
}
