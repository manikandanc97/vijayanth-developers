import "server-only";

/*
 * Server environment flags and configuration, read in one place. Never import this module from a
 * Client Component (the `server-only` import fails the build if that happens). Only `NEXT_PUBLIC_*`
 * variables may ever reach the browser.
 */

export interface SupabaseServerConfig {
  url: string;
  anonKey: string;
  serviceRoleKey: string | null;
  storageBucket: string;
}

/**
 * Whether sample (demo) review cards may be shown while no verified reviews exist.
 * On by default in every environment, production included; set `REVIEWS_CLIENT_DEMO=false`
 * to hide the section until real reviews arrive.
 */
export function isReviewsClientDemoEnabled(): boolean {
  return process.env.REVIEWS_CLIENT_DEMO !== "false";
}

/**
 * Returns server-side Supabase configuration when `NEXT_PUBLIC_SUPABASE_URL` and
 * `NEXT_PUBLIC_SUPABASE_ANON_KEY` are both set; otherwise returns `null` so the app
 * seamlessly uses the local JSON CMS store.
 */
export function getSupabaseConfig(): SupabaseServerConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || null;
  const storageBucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "media";

  return { url, anonKey, serviceRoleKey, storageBucket };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}
