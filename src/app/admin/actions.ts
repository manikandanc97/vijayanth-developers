"use server";

import { revalidatePath, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { connection } from "next/server";
import {
  adminSessionCookieOptions,
  isAdminAuthConfigured,
  requireAdmin,
  saveNewAdminCredentials,
  verifyCurrentAdminPassword,
} from "@/lib/admin/auth";
import { ADMIN_SESSION_COOKIE, createSessionToken } from "@/lib/admin/session-token";
import {
  deleteBlogArticle,
  deleteProject,
  saveAboutPage,
  saveBlogsPage,
  saveCareers,
  saveGalleryPage,
  saveHeaderFooter,
  saveHomePage,
  saveServices,
  saveSettings,
  upsertBlogArticle,
  upsertProject,
} from "@/lib/data/admin-content";
import { CMS_CACHE_TAG } from "@/lib/data/cms-store";
import { CmsValidationError } from "@/lib/admin/validation";
import { getSupabaseConfig } from "@/lib/env";
import type { ActionResult } from "@/types/admin";

/*
 * Admin Server Actions. Every action authenticates, validates on the server (inside the data
 * layer), persists, then immediately expires `CMS_CACHE_TAG` via `updateTag` and revalidates
 * both the layout and affected public/admin routes for instant read-your-own-writes updates.
 */

function parseValidationFieldErrors(message: string): Record<string, string> | undefined {
  const separator = message.indexOf(":");
  if (separator <= 0) return undefined;
  const field = message.slice(0, separator).trim();
  const detail = message.slice(separator + 1).trim();
  if (!field || !detail) return undefined;
  return { [field]: detail };
}

function formatActionError(error: unknown): { error: string; fieldErrors?: Record<string, string> } {
  if (error instanceof CmsValidationError) {
    return {
      error: error.message,
      fieldErrors: parseValidationFieldErrors(error.message),
    };
  }
  // Anything else (storage/network failures) may carry database internals: log it, never return it.
  return { error: "Could not save your changes. Please try again in a moment." };
}

async function run<T>(
  task: () => Promise<T>,
  message: string,
  paths: readonly string[] = []
): Promise<ActionResult<T>> {
  await requireAdmin();
  try {
    const data = await task();
    updateTag(CMS_CACHE_TAG);
    revalidatePath("/", "layout");
    for (const path of paths) {
      revalidatePath(path);
    }
    return { ok: true, message, updatedAt: new Date().toISOString(), data };
  } catch (error) {
    console.error("[admin] save failed", error);
    const { error: errorMessage, fieldErrors } = formatActionError(error);
    return { ok: false, error: errorMessage, ...(fieldErrors ? { fieldErrors } : {}) };
  }
}

export async function saveSettingsAction(input: unknown) {
  return run(
    () => saveSettings(input),
    "Settings saved and published to live site.",
    ["/", "/contact", "/admin", "/admin/settings"]
  );
}

export async function saveHeaderFooterAction(input: unknown) {
  return run(
    () => saveHeaderFooter(input),
    "Header & Footer saved and published to live site.",
    ["/", "/contact", "/admin", "/admin/header-footer"]
  );
}

export async function saveHomePageAction(input: unknown) {
  return run(
    () => saveHomePage(input),
    "Home page saved and published to live site.",
    ["/", "/admin", "/admin/home"]
  );
}

export async function saveAboutPageAction(input: unknown) {
  return run(
    () => saveAboutPage(input),
    "About page saved and published to live site.",
    ["/about", "/admin", "/admin/about"]
  );
}

export async function saveServicesAction(input: unknown) {
  return run(
    () => saveServices(input),
    "Services saved and published to live site.",
    ["/", "/services", "/admin", "/admin/services"]
  );
}

export async function saveProjectAction(input: unknown) {
  return run(
    () => upsertProject(input),
    "Project saved and published to live site.",
    ["/", "/projects", "/admin", "/admin/projects"]
  );
}

export async function deleteProjectAction(id: string) {
  return run(
    () => deleteProject(id),
    "Project deleted.",
    ["/", "/projects", "/admin", "/admin/projects"]
  );
}

export async function saveGalleryPageAction(input: unknown) {
  return run(
    () => saveGalleryPage(input),
    "Gallery saved and published to live site.",
    ["/", "/gallery", "/admin", "/admin/gallery"]
  );
}

export async function saveCareersAction(input: unknown) {
  return run(
    () => saveCareers(input),
    "Careers saved and published to live site.",
    ["/careers", "/admin", "/admin/careers"]
  );
}

export async function saveBlogArticleAction(input: unknown) {
  return run(
    () => upsertBlogArticle(input),
    "Article saved and published to live site.",
    ["/blogs", "/admin", "/admin/blogs"]
  );
}

export async function deleteBlogArticleAction(id: string) {
  return run(
    () => deleteBlogArticle(id),
    "Article deleted.",
    ["/blogs", "/admin", "/admin/blogs"]
  );
}

export async function saveBlogsPageAction(input: unknown) {
  return run(
    () => saveBlogsPage(input),
    "Blogs page saved and published to live site.",
    ["/blogs", "/admin", "/admin/blogs"]
  );
}

export async function updateAdminCredentialsAction(raw: unknown): Promise<
  ActionResult<{ username: string; updatedAt: string }>
> {
  await connection();
  await requireAdmin();

  if (!isAdminAuthConfigured()) {
    return { ok: false, error: "Admin session signing is not configured on this server." };
  }

  const input = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const currentPassword = typeof input.currentPassword === "string" ? input.currentPassword : "";
  const username = typeof input.username === "string" ? input.username.trim() : "";
  const newPassword = typeof input.newPassword === "string" ? input.newPassword : "";
  const confirmPassword = typeof input.confirmPassword === "string" ? input.confirmPassword : "";

  if (!currentPassword) {
    return { ok: false, error: "Enter your current password to verify this change." };
  }
  if (username.length < 3 || username.length > 60) {
    return { ok: false, error: "Admin username must be between 3 and 60 characters." };
  }
  if (/\s/.test(username)) {
    return { ok: false, error: "Admin username cannot contain spaces." };
  }
  if (newPassword.length > 0 && newPassword.length < 8) {
    return { ok: false, error: "New password must be at least 8 characters long." };
  }
  if (newPassword.length > 200) {
    return { ok: false, error: "New password is too long." };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: "New password and confirmation do not match." };
  }
  if (!getSupabaseConfig()?.serviceRoleKey) {
    return {
      ok: false,
      error: "Credential changes need Supabase with SUPABASE_SERVICE_ROLE_KEY configured on the server.",
    };
  }

  try {
    const verification = await verifyCurrentAdminPassword(currentPassword);
    if (!verification.ok) {
      return { ok: false, error: "Current password is incorrect." };
    }

    const saved = await saveNewAdminCredentials({
      username,
      newPassword: newPassword.length > 0 ? newPassword : undefined,
      existingPasswordHash: verification.storedHash,
      currentPassword,
    });

    const token = await createSessionToken(saved.username);
    (await cookies()).set(ADMIN_SESSION_COOKIE, token, adminSessionCookieOptions);

    revalidatePath("/admin/settings");
    return {
      ok: true,
      message: "Admin credentials updated successfully.",
      updatedAt: saved.updatedAt,
      data: saved,
    };
  } catch (error) {
    console.error("[admin] credentials update failed", error);
    return { ok: false, error: "Failed to update admin credentials. Please try again in a moment." };
  }
}
