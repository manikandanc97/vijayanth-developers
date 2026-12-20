/** True for site-relative paths and https URLs (e.g. Supabase Storage) that next/image can render. */
export function isPreviewableImageSrc(src: string | undefined): boolean {
  if (!src) return false;
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    return new URL(src).protocol === "https:";
  } catch {
    return false;
  }
}
