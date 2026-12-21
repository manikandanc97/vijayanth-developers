import type { ReactNode } from "react";
import { Suspense } from "react";
import { AdminSidebar, AdminTopBar } from "@/components/admin/admin-nav";
import {
  AdminSidebarSkeleton,
  AdminTopBarSkeleton,
  AdminTwoPaneSkeleton,
} from "@/components/admin/admin-skeletons";
import { UnsavedChangesProvider } from "@/components/admin/unsaved-changes-context";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

/** Admin shell. Every page inside calls `requireAdmin()`; `src/proxy.ts` redirects early. */
export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  return (
    <UnsavedChangesProvider>
      <div className="flex min-h-dvh flex-1 bg-background">
        <Suspense fallback={<AdminSidebarSkeleton />}>
          <AdminSidebar />
        </Suspense>
        <div className="flex min-h-dvh min-w-0 flex-1 flex-col lg:pl-64">
          <Suspense fallback={<AdminTopBarSkeleton />}>
            <AdminTopBar />
          </Suspense>
          <main className="flex flex-1 flex-col px-4 pt-6 md:px-8 md:pt-8">
            <Suspense fallback={<AdminTwoPaneSkeleton />}>
              {children}
            </Suspense>
          </main>
        </div>
      </div>
    </UnsavedChangesProvider>
  );
}
