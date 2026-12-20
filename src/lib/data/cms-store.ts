import "server-only";
import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import { mockSiteContent } from "@/content/site";
import { isSupabaseConfigured } from "@/lib/env";
import {
  readSiteContentFromSupabase,
  seedSiteContentToSupabaseIfMissing,
  writeSiteContentToSupabase,
  type SyncTableScope,
} from "@/lib/supabase/server";
import type { SiteContent } from "@/types/content";

export type { SyncTableScope };

/*
 * CMS storage adapter — the ONLY module that knows where editable content is persisted.
 *
 *   Local mode (default):  src/content/cms-data.json (seeded from src/content/site.ts)
 *   Supabase mode (auto):  Activated when NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY
 *                          are set in `.env.local` (writes require SUPABASE_SERVICE_ROLE_KEY).
 *
 * - `readPublishedContent` is cached and tagged for the public site.
 * - `readContentForEditing` always reads fresh data for the admin panel.
 * - `updateContent` applies a mutation and persists it atomically. Callers invalidate the
 *   `CMS_CACHE_TAG` tag and revalidate paths afterwards.
 */

export const CMS_CACHE_TAG = "cms-content";

const DATA_FILE = path.join(process.cwd(), "src", "content", "cms-data.json");

async function readFromDisk(): Promise<SiteContent> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as SiteContent;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return structuredClone(mockSiteContent);
    }
    throw error;
  }
}

let seedInFlight: Promise<SiteContent> | null = null;

async function ensureSeededInSupabase(): Promise<SiteContent> {
  if (!seedInFlight) {
    seedInFlight = (async () => {
      const initialContent = await readFromDisk();
      return seedSiteContentToSupabaseIfMissing(initialContent);
    })().finally(() => {
      seedInFlight = null;
    });
  }
  return seedInFlight;
}

async function readFromSource(): Promise<SiteContent> {
  if (isSupabaseConfigured()) {
    const remote = await readSiteContentFromSupabase();
    if (remote) return remote;
    // Table is empty: auto-seed once from local snapshot and read back strictly from Supabase.
    return ensureSeededInSupabase();
  }
  return readFromDisk();
}

/** Public read path: cached until an admin write invalidates `CMS_CACHE_TAG`. */
export async function readPublishedContent(): Promise<SiteContent> {
  "use cache";
  cacheTag(CMS_CACHE_TAG);
  cacheLife("max");
  return readFromSource();
}

/** Admin read path: never cached, so editors always see the latest saved state. */
export async function readContentForEditing(): Promise<SiteContent> {
  return readFromSource();
}

let writeQueue: Promise<unknown> = Promise.resolve();

/**
 * Applies `mutate` to a fresh copy of the stored content and persists the result.
 * Uses Supabase when configured; otherwise writes atomically to `src/content/cms-data.json`.
 * Pass `syncTables` to sync only the normalized Supabase tables affected by the mutation.
 */
export function updateContent(
  mutate: (draft: SiteContent) => void,
  options?: { syncTables?: readonly SyncTableScope[] }
): Promise<SiteContent> {
  const run = async () => {
    const draft = structuredClone(await readFromSource());
    mutate(draft);

    if (isSupabaseConfigured()) {
      await writeSiteContentToSupabase(draft, { syncTables: options?.syncTables });
      return draft;
    }

    const tempFile = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
    await writeFile(tempFile, `${JSON.stringify(draft, null, 2)}\n`, "utf8");
    await rename(tempFile, DATA_FILE);
    return draft;
  };
  const result = writeQueue.then(run, run);
  writeQueue = result.catch(() => undefined);
  return result;
}
