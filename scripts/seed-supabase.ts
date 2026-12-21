import { readFile } from "node:fs/promises";
import path from "node:path";
import type { SiteContent } from "../src/types/content";

/*
 * Idempotent seed & sync script for Supabase:
 *   - `public.cms_documents` (row id: `site_content`)
 *   - `public.site_settings`, `public.services`, `public.projects`,
 *     `public.gallery_items`, `public.career_jobs`, `public.blog_categories`, `public.blog_articles`
 *
 * Usage:
 *   npm run db:seed              # Seeds cms_documents if missing, then syncs all normalized tables
 *   npm run db:seed -- --force   # Overwrites cms_documents from src/content/cms-data.json, then syncs all tables
 *
 * Reads `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from `.env.local`
 * (loaded via `node --env-file-if-exists=.env.local`).
 */

const TABLE_NAME = "cms_documents";
const DOCUMENT_ID = "site_content";
const DATA_FILE = path.join(process.cwd(), "src", "content", "cms-data.json");

const NORMALIZED_TABLES = [
  "cms_documents",
  "site_settings",
  "services",
  "projects",
  "gallery_items",
  "career_jobs",
  "blog_categories",
  "blog_articles",
] as const;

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

async function assertOk(response: Response, label: string): Promise<void> {
  if (!response.ok) {
    throw new Error(`Supabase ${label} failed (${response.status}): ${await response.text().catch(() => "unknown error")}`);
  }
}

async function upsertRows(
  url: string,
  key: string,
  table: string,
  rows: Record<string, unknown>[],
  onConflict = "id"
): Promise<void> {
  if (rows.length === 0) return;
  const response = await fetch(`${url}/rest/v1/${table}?on_conflict=${onConflict}`, {
    method: "POST",
    headers: buildHeaders(key, { Prefer: "resolution=merge-duplicates,return=minimal" }),
    body: JSON.stringify(rows),
  });
  await assertOk(response, `upsert ${table}`);
}

async function deleteStaleRows(url: string, key: string, table: string, keepIds: string[]): Promise<void> {
  const existingRes = await fetch(`${url}/rest/v1/${table}?select=id`, {
    method: "GET",
    headers: buildHeaders(key),
  });
  await assertOk(existingRes, `read ids for ${table}`);

  const existingRows = (await existingRes.json()) as { id: string }[];
  const keepSet = new Set(keepIds);
  const staleIds = existingRows.map((row) => row.id).filter((id) => !keepSet.has(id));
  if (staleIds.length === 0) return;

  const filterList = staleIds.map((id) => `"${id.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`).join(",");
  const deleteRes = await fetch(`${url}/rest/v1/${table}?id=in.(${encodeURIComponent(filterList)})`, {
    method: "DELETE",
    headers: buildHeaders(key, { Prefer: "return=minimal" }),
  });
  await assertOk(deleteRes, `delete stale ${table}`);
}

async function syncNormalizedTables(url: string, key: string, content: SiteContent): Promise<void> {
  const now = new Date().toISOString();
  const { settings, services, projects, blogArticles, publicPages } = content;
  const serviceDetailsBySlug = new Map(publicPages.serviceDetails.map((detail) => [detail.slug, detail]));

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

  await upsertRows(url, key, "site_settings", [siteSettingsRow]);
  await upsertRows(url, key, "services", serviceRows);
  await upsertRows(url, key, "projects", projectRows);
  await upsertRows(url, key, "gallery_items", galleryRows);
  await upsertRows(url, key, "career_jobs", careerRows);
  await upsertRows(url, key, "blog_categories", blogCategoryRows);
  await upsertRows(url, key, "blog_articles", blogArticleRows);

  await deleteStaleRows(url, key, "services", serviceRows.map((r) => r.id));
  await deleteStaleRows(url, key, "projects", projectRows.map((r) => r.id));
  await deleteStaleRows(url, key, "gallery_items", galleryRows.map((r) => r.id));
  await deleteStaleRows(url, key, "career_jobs", careerRows.map((r) => r.id));
  await deleteStaleRows(url, key, "blog_articles", blogArticleRows.map((r) => r.id));
  await deleteStaleRows(url, key, "blog_categories", blogCategoryRows.map((r) => r.id));
}

async function fetchRowCount(url: string, key: string, table: string): Promise<number> {
  const res = await fetch(`${url}/rest/v1/${table}?select=id`, {
    method: "HEAD",
    headers: buildHeaders(key, { Prefer: "count=exact" }),
  });
  await assertOk(res, `count ${table}`);
  const range = res.headers.get("content-range") ?? "";
  const total = range.split("/")[1];
  return total ? Number(total) : 0;
}

async function main() {
  const force = process.argv.includes("--force");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL in environment / .env.local.");
  }
  if (!serviceRoleKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY in environment / .env.local.");
  }

  const readEndpoint = `${url}/rest/v1/${TABLE_NAME}?id=eq.${DOCUMENT_ID}&select=id,payload,updated_at&limit=1`;
  const existingRes = await fetch(readEndpoint, {
    method: "GET",
    headers: buildHeaders(serviceRoleKey),
  });
  await assertOk(existingRes, `query ${TABLE_NAME}`);

  const existingRows = (await existingRes.json()) as CmsDocumentRow[];
  let authoritativeContent: SiteContent;

  if (existingRows.length > 0 && !force) {
    console.log(
      `[db:seed] Row "${DOCUMENT_ID}" already exists in public.${TABLE_NAME} (updated_at=${existingRows[0].updated_at ?? "unknown"}). Keeping it and syncing normalized tables.`
    );
    authoritativeContent = existingRows[0].payload;
  } else {
    const raw = await readFile(DATA_FILE, "utf8");
    const content = JSON.parse(raw) as SiteContent;

    const writeRes = await fetch(`${url}/rest/v1/${TABLE_NAME}?on_conflict=id`, {
      method: "POST",
      headers: buildHeaders(serviceRoleKey, {
        Prefer: force
          ? "resolution=merge-duplicates,return=minimal"
          : "resolution=ignore-duplicates,return=minimal",
      }),
      body: JSON.stringify({
        id: DOCUMENT_ID,
        payload: content,
        updated_at: new Date().toISOString(),
      }),
    });
    await assertOk(writeRes, `seed ${TABLE_NAME}`);

    const verifyRes = await fetch(readEndpoint, {
      method: "GET",
      headers: buildHeaders(serviceRoleKey),
    });
    await assertOk(verifyRes, `verify ${TABLE_NAME}`);

    const verifiedRows = (await verifyRes.json()) as CmsDocumentRow[];
    if (!verifiedRows[0]?.payload) {
      throw new Error(`Seed verification failed: row "${DOCUMENT_ID}" was not found in public.${TABLE_NAME}.`);
    }
    authoritativeContent = verifiedRows[0].payload;
    console.log(
      `[db:seed] ${force ? "Overwrote" : "Seeded"} "${DOCUMENT_ID}" in public.${TABLE_NAME} (updated_at=${verifiedRows[0].updated_at ?? "unknown"}).`
    );
  }

  await syncNormalizedTables(url, serviceRoleKey, authoritativeContent);

  console.log("[db:seed] Synced normalized tables. Verified row counts:");
  for (const table of NORMALIZED_TABLES) {
    const count = await fetchRowCount(url, serviceRoleKey, table);
    console.log(`  - public.${table}: ${count}`);
  }
}

main().catch((error: unknown) => {
  console.error("[db:seed] Error:", error instanceof Error ? error.message : error);
  process.exit(1);
});
