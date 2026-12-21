import { randomUUID } from "node:crypto";
import { apiError, apiOk, authorizeAdminApi } from "@/lib/admin/api-guard";
import { getSupabaseConfig } from "@/lib/env";

/*
 * Protected image upload endpoint for `/admin` editors.
 *   POST /api/admin/upload  (multipart/form-data: `file`, optional `folder`)
 *
 * Security:
 *   - Requires verified signed HttpOnly admin session + same-origin check.
 *   - Allows only jpg/jpeg/png/webp up to 5 MB, verified by declared type AND file signature.
 *   - Uses `SUPABASE_SERVICE_ROLE_KEY` exclusively on the server.
 */

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
/** Multipart overhead allowance on top of the file itself before the body is even parsed. */
const MAX_REQUEST_BYTES = MAX_UPLOAD_BYTES + 64 * 1024;

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function sanitizeFolder(raw: unknown): string {
  if (typeof raw !== "string") return "uploads";
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9/-]/g, "-")
    .replace(/\/+/g, "/")
    .replace(/^\/|\/$/g, "");
  return cleaned && !cleaned.includes("..") ? cleaned.slice(0, 60) : "uploads";
}

function sanitizeBaseName(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^.]+$/, "");
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug || "image";
}

/** Confirms the file's leading bytes match its declared image type (blocks renamed non-images). */
function hasImageSignature(bytes: Uint8Array, mime: string): boolean {
  const startsWith = (signature: number[], offset = 0) => signature.every((byte, index) => bytes[offset + index] === byte);
  switch (mime) {
    case "image/jpeg":
      return startsWith([0xff, 0xd8, 0xff]);
    case "image/png":
      return startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "image/webp":
      return startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8);
    default:
      return false;
  }
}

/** Buckets already verified in this server process (skips two Storage round-trips per upload). */
const verifiedBuckets = new Set<string>();

async function ensureBucketExists(url: string, serviceRoleKey: string, bucket: string): Promise<void> {
  if (verifiedBuckets.has(bucket)) return;
  const headers = { apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}` };

  const checkRes = await fetch(`${url}/storage/v1/bucket/${encodeURIComponent(bucket)}`, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  if (!checkRes.ok) {
    const checkText = await checkRes.text().catch(() => "");
    const missing = checkRes.status === 404 || checkText.toLowerCase().includes("not found");
    if (!missing) throw new Error(`Failed to verify storage bucket "${bucket}" (${checkRes.status}): ${checkText}`);

    const createRes = await fetch(`${url}/storage/v1/bucket`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        id: bucket,
        name: bucket,
        public: true,
        file_size_limit: MAX_UPLOAD_BYTES,
        allowed_mime_types: Object.keys(ALLOWED_MIME_TO_EXT),
      }),
      cache: "no-store",
    });
    if (!createRes.ok) {
      const createText = await createRes.text().catch(() => "");
      // Another request may have created it concurrently.
      if (createRes.status !== 409 && !createText.toLowerCase().includes("already exists")) {
        throw new Error(`Failed to create storage bucket "${bucket}" (${createRes.status}): ${createText}`);
      }
    }
  }
  verifiedBuckets.add(bucket);
}

export async function POST(request: Request) {
  const auth = await authorizeAdminApi(request, { requireSameOrigin: true });
  if ("response" in auth) return auth.response;

  const config = getSupabaseConfig();
  if (!config) {
    return apiError("Image uploads are unavailable: Supabase is not configured on this server.", 503);
  }
  if (!config.serviceRoleKey) {
    return apiError("Image uploads are unavailable: SUPABASE_SERVICE_ROLE_KEY is not set on this server.", 503);
  }

  // Reject oversized bodies before buffering them into memory for multipart parsing.
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
    return apiError("Image must be 5 MB or smaller.", 413);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return apiError("Invalid multipart form-data request.", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return apiError("Please choose an image file to upload.", 400);
  }

  const ext = ALLOWED_MIME_TO_EXT[file.type];
  if (!ext) {
    return apiError("Only JPG, PNG, and WebP images are allowed.", 400);
  }

  if (file.size === 0) {
    return apiError("Selected file is empty.", 400);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return apiError("Image must be 5 MB or smaller.", 413);
  }

  const folder = sanitizeFolder(formData.get("folder"));
  const baseName = sanitizeBaseName(file.name);
  const objectPath = `${folder}/${baseName}-${randomUUID().slice(0, 8)}.${ext}`;
  const bucket = config.storageBucket;

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!hasImageSignature(bytes, file.type)) {
    return apiError("The file content is not a valid JPG, PNG, or WebP image.", 400);
  }

  try {
    await ensureBucketExists(config.url, config.serviceRoleKey, bucket);

    const uploadEndpoint = `${config.url}/storage/v1/object/${encodeURIComponent(bucket)}/${objectPath
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`;

    const uploadRes = await fetch(uploadEndpoint, {
      method: "POST",
      headers: {
        apikey: config.serviceRoleKey,
        Authorization: `Bearer ${config.serviceRoleKey}`,
        "Content-Type": file.type,
        "x-upsert": "false",
        "cache-control": "public, max-age=31536000, immutable",
      },
      body: bytes,
      cache: "no-store",
    });

    if (!uploadRes.ok) {
      const errorText = await uploadRes.text().catch(() => "unknown error");
      console.error("[api/admin/upload]", uploadRes.status, errorText);
      return apiError(`Image upload failed (${uploadRes.status}). Please try again.`, 500);
    }

    const publicUrl = `${config.url}/storage/v1/object/public/${encodeURIComponent(bucket)}/${objectPath
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`;

    return apiOk(
      {
        url: publicUrl,
        path: objectPath,
        bucket,
        size: file.size,
        contentType: file.type,
      },
      "Image uploaded.",
      201
    );
  } catch (error) {
    console.error("[api/admin/upload]", error);
    // Details stay in server logs; the client only gets a safe message.
    return apiError("Something went wrong while uploading the image. Please try again.", 500);
  }
}
