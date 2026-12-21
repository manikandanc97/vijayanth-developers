import "server-only";
import { getSupabaseConfig } from "@/lib/env";
import type { SiteContent } from "@/types/content";

/*
 * Server-only Supabase PostgREST adapter for `SiteContent`.
 *
 * Uses built-in `fetch` (zero extra dependencies) and activates automatically when
 * `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are configured in `.env.local`.
 * Privileged writes use `SUPABASE_SERVICE_ROLE_KEY` exclusively on the server.
 */

const TABLE_NAME = "cms_documents";
const DOCUMENT_ID = "site_content";

/** Normalized Supabase table groups that can be synced selectively per mutation. */
export type SyncTableScope =
  | "site_settings"
  | "services"
  | "projects"
  | "gallery_items"
  | "career_jobs"
  | "blogs";

const ALL_SYNC_SCOPES: readonly SyncTableScope[] = [
  "site_settings",
  "services",
  "projects",
  "gallery_items",
  "career_jobs",
  "blogs",
];

export interface WriteSiteContentOptions {
  /**
   * Normalized table scopes to synchronize after updating `cms_documents`.
   * - Omit (`undefined`) to sync all normalized tables (e.g. full seed).
   * - Pass `[]` when only `cms_documents` changed (e.g. `home`, `about`).
   */
  syncTables?: readonly SyncTableScope[];
}

interface CmsDocumentRow {
  id: string;
  payload: SiteContent;
  updated_at?: string;
}

function buildHeaders(key: string, extra?: Record<string, string>): HeadersInit {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

/**
 * Reads the published `SiteContent` document from Supabase.
 * Returns `null` if Supabase is not configured or the row has not been seeded yet.
 */
export async function readSiteContentFromSupabase(): Promise<SiteContent | null> {
  const config = getSupabaseConfig();
  if (!config) return null;

  const endpoint = `${config.url}/rest/v1/${TABLE_NAME}?id=eq.${DOCUMENT_ID}&select=id,payload&limit=1`;
  const key = config.serviceRoleKey ?? config.anonKey;

  const response = await fetch(endpoint, {
    method: "GET",
    headers: buildHeaders(key),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Supabase read failed (${response.status}): ${await response.text().catch(() => "unknown error")}`);
  }

  const rows = (await response.json()) as CmsDocumentRow[];
  return rows[0]?.payload ?? null;
}

/**
 * Checks whether a normalized table response succeeded, throwing a clear contextual error otherwise.
 */
async function assertOk(response: Response, label: string): Promise<void> {
  if (!response.ok) {
    throw new Error(`Supabase ${label} failed (${response.status}): ${await response.text().catch(() => "unknown error")}`);
  }
}

async function upsertTableRows(
  url: string,
  serviceRoleKey: string,
  table: string,
  rows: Record<string, unknown>[],
  onConflict = "id"
): Promise<void> {
  if (rows.length === 0) return;
  const response = await fetch(`${url}/rest/v1/${table}?on_conflict=${onConflict}`, {
    method: "POST",
    headers: buildHeaders(serviceRoleKey, {
      Prefer: "resolution=merge-duplicates,return=minimal",
    }),
    body: JSON.stringify(rows),
    cache: "no-store",
  });
  await assertOk(response, `upsert ${table}`);
}

async function deleteStaleTableRows(
  url: string,
  serviceRoleKey: string,
  table: string,
  keepIds: string[]
): Promise<void> {
  const existingRes = await fetch(`${url}/rest/v1/${table}?select=id`, {
    method: "GET",
    headers: buildHeaders(serviceRoleKey),
    cache: "no-store",
  });
  await assertOk(existingRes, `read ids for ${table}`);

  const existingRows = (await existingRes.json()) as { id: string }[];
  const keepSet = new Set(keepIds);
  const staleIds = existingRows.map((row) => row.id).filter((id) => !keepSet.has(id));
  if (staleIds.length === 0) return;

  const filterList = staleIds.map((id) => `"${id.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`).join(",");
  const deleteRes = await fetch(
    `${url}/rest/v1/${table}?id=in.(${encodeURIComponent(filterList)})`,
    {
      method: "DELETE",
      headers: buildHeaders(serviceRoleKey, { Prefer: "return=minimal" }),
      cache: "no-store",
    }
  );
  await assertOk(deleteRes, `delete stale ${table}`);
}

/**
 * Synchronizes the specified normalized Supabase tables (or all tables when `tables` is omitted)
 * with the provided `SiteContent` snapshot.
 * Runs independent table upserts and stale-row deletes concurrently with `Promise.all` while
 * preserving FK order (`blog_categories` before `blog_articles` on upsert; `blog_articles`
 * before `blog_categories` on delete).
 */
export async function syncNormalizedTablesToSupabase(
  content: SiteContent,
  tables: readonly SyncTableScope[] = ALL_SYNC_SCOPES
): Promise<void> {
  if (tables.length === 0) return;

  const config = getSupabaseConfig();
  if (!config) {
    throw new Error("Supabase is not configured.");
  }
  if (!config.serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is required on the server to sync normalized Supabase tables.");
  }

  const scopeSet = new Set<SyncTableScope>(tables);
  const { url, serviceRoleKey } = config;
  const now = new Date().toISOString();

  const { settings, services, projects, blogArticles, publicPages } = content;
  const serviceDetailsBySlug = new Map(publicPages.serviceDetails.map((detail) => [detail.slug, detail]));

  const upsertTasks: Promise<void>[] = [];
  const deleteTasks: Promise<void>[] = [];

  if (scopeSet.has("site_settings")) {
    const siteSettingsRow = {
      id: "default",
      brand_name: settings.brandName,
      tagline: settings.tagline,
      site_url: settings.siteUrl,
      email: settings.email,
      phone: settings.phone,
      contact_verified: settings.contactVerified ?? false,
      region_label: settings.regionLabel ?? null,
      address: settings.address,
      business_hours: settings.businessHours,
      whatsapp_number: settings.whatsappNumber ?? null,
      whatsapp_message: settings.whatsappMessage ?? null,
      header_call_label: settings.headerCallLabel,
      header_action: settings.headerAction,
      social_links: settings.socialLinks,
      footer: settings.footer,
      seo: settings.seo,
      updated_at: now,
    };
    upsertTasks.push(upsertTableRows(url, serviceRoleKey, "site_settings", [siteSettingsRow]));
  }

  if (scopeSet.has("services")) {
    const serviceRows = services.map((service, index) => {
      const hrefSlug = service.action.href.split("/").filter(Boolean).pop() ?? service.id;
      const detail = serviceDetailsBySlug.get(hrefSlug) ?? serviceDetailsBySlug.get(service.id) ?? null;
      const slug = detail?.slug ?? hrefSlug;
      return {
        id: service.id,
        slug,
        title: service.title,
        description: service.description,
        status: service.status ?? null,
        variant: service.variant,
        image: service.image,
        action: service.action,
        detail,
        display_order: index + 1,
        updated_at: now,
      };
    });
    upsertTasks.push(upsertTableRows(url, serviceRoleKey, "services", serviceRows));
    deleteTasks.push(deleteStaleTableRows(url, serviceRoleKey, "services", serviceRows.map((r) => r.id)));
  }

  if (scopeSet.has("projects")) {
    const projectRows = projects.map((project) => ({
      id: project.id,
      slug: project.slug,
      title: project.title,
      location: project.location ?? null,
      category: project.category ?? null,
      status: project.status ?? null,
      project_type: project.projectType ?? null,
      summary: project.summary ?? null,
      area_sq_ft: project.areaSqFt ?? null,
      completion_year: project.completionYear ?? null,
      featured: project.featured,
      display_order: project.displayOrder,
      image: project.image,
      snapshot: project.snapshot ?? null,
      overview: project.overview ?? null,
      highlights: project.highlights ?? null,
      gallery: project.gallery ?? null,
      location_details: project.locationDetails ?? null,
      faqs: project.faqs ?? null,
      seo: project.seo ?? null,
      updated_at: now,
    }));
    upsertTasks.push(upsertTableRows(url, serviceRoleKey, "projects", projectRows));
    deleteTasks.push(deleteStaleTableRows(url, serviceRoleKey, "projects", projectRows.map((r) => r.id)));
  }

  if (scopeSet.has("gallery_items")) {
    const galleryRows = publicPages.gallery.items.map((item) => ({
      id: item.id,
      caption: item.caption,
      category: item.category,
      image: item.image,
      is_illustrative: item.isIllustrative ?? false,
      visual_note: item.visualNote ?? null,
      placement: item.placement,
      display_order: item.displayOrder,
      updated_at: now,
    }));
    upsertTasks.push(upsertTableRows(url, serviceRoleKey, "gallery_items", galleryRows));
    deleteTasks.push(deleteStaleTableRows(url, serviceRoleKey, "gallery_items", galleryRows.map((r) => r.id)));
  }

  if (scopeSet.has("career_jobs")) {
    const careerRows = publicPages.careers.jobs.map((job) => ({
      id: job.id,
      title: job.title,
      department: job.department,
      location: job.location,
      employment_type: job.employmentType,
      experience_requirements: job.experienceRequirements,
      description: job.description,
      application_instructions: job.applicationInstructions,
      status: job.status,
      display_order: job.displayOrder,
      updated_at: now,
    }));
    upsertTasks.push(upsertTableRows(url, serviceRoleKey, "career_jobs", careerRows));
    deleteTasks.push(deleteStaleTableRows(url, serviceRoleKey, "career_jobs", careerRows.map((r) => r.id)));
  }

  if (scopeSet.has("blogs")) {
    const blogCategoryRows = publicPages.blogs.categories.map((category, index) => ({
      id: category.id,
      label: category.label,
      display_order: index + 1,
    }));
    const blogArticleRows = blogArticles.map((article) => ({
      id: article.id,
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      category: article.category,
      publication_date: article.publicationDate,
      reading_time_minutes: article.readingTimeMinutes,
      image: article.image,
      author_name: article.authorName ?? null,
      author_role: article.authorRole ?? null,
      intro_paragraph: article.introParagraph ?? null,
      sections: article.sections ?? [],
      key_takeaway: article.keyTakeaway ?? null,
      sidebar_cta: article.sidebarCta ?? null,
      body: article.body,
      related_slugs: article.relatedSlugs,
      status: article.status,
      featured: article.featured,
      display_order: article.displayOrder,
      seo: article.seo,
      updated_at: now,
    }));

    // Upsert categories before articles to satisfy FK constraint.
    upsertTasks.push(
      (async () => {
        await upsertTableRows(url, serviceRoleKey, "blog_categories", blogCategoryRows);
        await upsertTableRows(url, serviceRoleKey, "blog_articles", blogArticleRows);
      })()
    );
    // Delete stale articles before stale categories to satisfy FK constraint.
    deleteTasks.push(
      (async () => {
        await deleteStaleTableRows(url, serviceRoleKey, "blog_articles", blogArticleRows.map((r) => r.id));
        await deleteStaleTableRows(url, serviceRoleKey, "blog_categories", blogCategoryRows.map((r) => r.id));
      })()
    );
  }

  // Run independent table upserts concurrently, then stale-row deletions concurrently.
  await Promise.all(upsertTasks);
  await Promise.all(deleteTasks);
}

/**
 * Inserts the initial `SiteContent` document only when `id = 'site_content'` does not exist yet.
 * Never overwrites an existing row; re-reads from Supabase so the database remains authoritative.
 */
export async function seedSiteContentToSupabaseIfMissing(content: SiteContent): Promise<SiteContent> {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error("Supabase is not configured.");
  }
  if (!config.serviceRoleKey) {
    throw new Error(
      "Supabase `public.cms_documents` is empty and SUPABASE_SERVICE_ROLE_KEY is missing. Run `npm run db:seed` first."
    );
  }

  const endpoint = `${config.url}/rest/v1/${TABLE_NAME}?on_conflict=id`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: buildHeaders(config.serviceRoleKey, {
      Prefer: "resolution=ignore-duplicates,return=minimal",
    }),
    body: JSON.stringify({
      id: DOCUMENT_ID,
      payload: content,
      updated_at: new Date().toISOString(),
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Supabase seed failed (${response.status}): ${await response.text().catch(() => "unknown error")}`);
  }

  const persisted = await readSiteContentFromSupabase();
  if (!persisted) {
    throw new Error("Supabase seed completed but `site_content` row could not be read back.");
  }

  await syncNormalizedTablesToSupabase(persisted);
  return persisted;
}

/**
 * Persists the updated `SiteContent` document into Supabase using the service role key.
 * Only syncs normalized tables listed in `options.syncTables` (omit to sync all; pass `[]`
 * when saving `home` or `about` to avoid unnecessary round trips).
 */
export async function writeSiteContentToSupabase(
  content: SiteContent,
  options?: WriteSiteContentOptions
): Promise<string> {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error("Supabase is not configured.");
  }
  if (!config.serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is required on the server to write CMS content to Supabase.");
  }

  const updatedAt = new Date().toISOString();
  const endpoint = `${config.url}/rest/v1/${TABLE_NAME}?on_conflict=id`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: buildHeaders(config.serviceRoleKey, {
      Prefer: "resolution=merge-duplicates,return=minimal",
    }),
    body: JSON.stringify({
      id: DOCUMENT_ID,
      payload: content,
      updated_at: updatedAt,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Supabase write failed (${response.status}): ${await response.text().catch(() => "unknown error")}`);
  }

  const tablesToSync = options?.syncTables ?? ALL_SYNC_SCOPES;
  if (tablesToSync.length > 0) {
    await syncNormalizedTablesToSupabase(content, tablesToSync);
  }

  return updatedAt;
}

// ---- Server-only Admin Credentials (RLS locked, service-role only) ----------

export interface AdminCredentialsRow {
  id: string;
  username: string;
  password_hash: string;
  updated_at: string;
}

const ADMIN_CREDENTIALS_TABLE = "admin_credentials";
const ADMIN_CREDENTIALS_ID = "default";

/**
 * Reads the hashed admin credentials record from Supabase using `SUPABASE_SERVICE_ROLE_KEY`.
 * Returns `null` if Supabase/service role is not configured, the table is missing, or no row exists yet.
 */
export async function readAdminCredentialsFromSupabase(): Promise<AdminCredentialsRow | null> {
  const config = getSupabaseConfig();
  if (!config || !config.serviceRoleKey) return null;

  const endpoint = `${config.url}/rest/v1/${ADMIN_CREDENTIALS_TABLE}?id=eq.${ADMIN_CREDENTIALS_ID}&select=id,username,password_hash,updated_at&limit=1`;
  const response = await fetch(endpoint, {
    method: "GET",
    headers: buildHeaders(config.serviceRoleKey),
    cache: "no-store",
  });

  if (!response.ok) {
    // Table may not exist yet in Supabase — fall back gracefully to env vars during reads.
    if (response.status === 404) return null;
    const text = await response.text().catch(() => "");
    if (text.includes("admin_credentials") && text.includes("does not exist")) return null;
    if (text.includes("PGRST205")) return null;
    throw new Error(`Supabase admin credentials read failed (${response.status}): ${text || "unknown error"}`);
  }

  const rows = (await response.json()) as AdminCredentialsRow[];
  return rows[0] ?? null;
}

/**
 * Inserts or updates the singleton hashed admin credentials row in Supabase.
 * Requires `SUPABASE_SERVICE_ROLE_KEY` exclusively on the server.
 */
export async function upsertAdminCredentialsToSupabase(input: {
  username: string;
  passwordHash: string;
}): Promise<{ username: string; updatedAt: string }> {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error("Supabase is not configured. Configure Supabase to update admin credentials.");
  }
  if (!config.serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is required on the server to update admin credentials.");
  }

  const updatedAt = new Date().toISOString();
  const endpoint = `${config.url}/rest/v1/${ADMIN_CREDENTIALS_TABLE}?on_conflict=id`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: buildHeaders(config.serviceRoleKey, {
      Prefer: "resolution=merge-duplicates,return=minimal",
    }),
    body: JSON.stringify({
      id: ADMIN_CREDENTIALS_ID,
      username: input.username,
      password_hash: input.passwordHash,
      updated_at: updatedAt,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Supabase admin credentials write failed (${response.status}): ${await response.text().catch(() => "unknown error")}`
    );
  }

  return { username: input.username, updatedAt };
}

// ---- Server-only Admin Login Rate Limiting (RLS locked, service-role only) --

const ADMIN_LOGIN_ATTEMPTS_TABLE = "admin_login_attempts";

interface LoginAttemptRow {
  client_key: string;
  attempt_count: number;
  reset_at: string;
}

/**
 * Checks and increments login attempts in Supabase `public.admin_login_attempts`.
 * Returns `null` when Supabase/service role is unavailable or the table does not exist yet
 * so callers can cleanly fall back to in-memory limiting during local/offline dev.
 */
export async function checkAndRecordAdminLoginAttempt(
  clientKey: string,
  maxAttempts: number,
  windowMs: number
): Promise<{ limited: boolean } | null> {
  const config = getSupabaseConfig();
  if (!config || !config.serviceRoleKey) return null;

  const encodedKey = encodeURIComponent(clientKey);
  const readRes = await fetch(
    `${config.url}/rest/v1/${ADMIN_LOGIN_ATTEMPTS_TABLE}?client_key=eq.${encodedKey}&select=client_key,attempt_count,reset_at&limit=1`,
    {
      method: "GET",
      headers: buildHeaders(config.serviceRoleKey),
      cache: "no-store",
    }
  );

  if (!readRes.ok) {
    if (readRes.status === 404) return null;
    const text = await readRes.text().catch(() => "");
    if (text.includes("admin_login_attempts") || text.includes("PGRST205")) return null;
    return null;
  }

  const rows = (await readRes.json()) as LoginAttemptRow[];
  const now = Date.now();
  const existing = rows[0];
  const isExpired = !existing || new Date(existing.reset_at).getTime() < now;
  const nextCount = isExpired ? 1 : existing.attempt_count + 1;
  const nextResetAt = isExpired ? new Date(now + windowMs).toISOString() : existing.reset_at;

  const writeRes = await fetch(
    `${config.url}/rest/v1/${ADMIN_LOGIN_ATTEMPTS_TABLE}?on_conflict=client_key`,
    {
      method: "POST",
      headers: buildHeaders(config.serviceRoleKey, {
        Prefer: "resolution=merge-duplicates,return=minimal",
      }),
      body: JSON.stringify({
        client_key: clientKey,
        attempt_count: nextCount,
        reset_at: nextResetAt,
        updated_at: new Date(now).toISOString(),
      }),
      cache: "no-store",
    }
  );

  if (!writeRes.ok) return null;
  return { limited: nextCount > maxAttempts };
}

export async function clearAdminLoginAttempts(clientKey: string): Promise<void> {
  const config = getSupabaseConfig();
  if (!config || !config.serviceRoleKey) return;

  await fetch(
    `${config.url}/rest/v1/${ADMIN_LOGIN_ATTEMPTS_TABLE}?client_key=eq.${encodeURIComponent(clientKey)}`,
    {
      method: "DELETE",
      headers: buildHeaders(config.serviceRoleKey, { Prefer: "return=minimal" }),
      cache: "no-store",
    }
  ).catch(() => undefined);
}

// ---- Server-only Public Contact Enquiries (RLS locked, service-role only) ---

const ENQUIRIES_TABLE = "enquiries";

export async function insertEnquiryToSupabase(input: {
  fullName: string;
  phone: string;
  email: string;
  service: string;
  project?: string;
  message: string;
  clientIp?: string;
}): Promise<{ ok: true } | { ok: false; reason: "unconfigured" | "failed" }> {
  const config = getSupabaseConfig();
  if (!config || !config.serviceRoleKey) {
    return { ok: false, reason: "unconfigured" };
  }

  const response = await fetch(`${config.url}/rest/v1/${ENQUIRIES_TABLE}`, {
    method: "POST",
    headers: buildHeaders(config.serviceRoleKey, { Prefer: "return=minimal" }),
    body: JSON.stringify({
      full_name: input.fullName,
      phone: input.phone,
      email: input.email,
      service: input.service,
      project: input.project ?? null,
      message: input.message,
      client_ip: input.clientIp ?? null,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    console.error(`[supabase/${ENQUIRIES_TABLE}] insert failed (${response.status})`);
    return { ok: false, reason: "failed" };
  }

  return { ok: true };
}
