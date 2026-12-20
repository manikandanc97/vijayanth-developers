"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

/*
 * Code-split image uploader: the upload/preview field only appears in Edit Mode, so its JS loads
 * on first edit instead of with every admin page. The placeholder reserves height to avoid shift.
 */
export const AdminImageField = dynamic(
  () => import("@/components/admin/admin-image-field").then((module) => module.AdminImageField),
  {
    loading: () => <Skeleton className="h-44 w-full rounded-xl" />,
  }
);
