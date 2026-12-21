import { NextResponse } from "next/server";
import { extractClientIp, isSameOriginRequest, readJsonBodyWithLimit } from "@/lib/security/request";
import { insertEnquiryToSupabase } from "@/lib/supabase/server";
import { isHoneypotTriggered, validateContactEnquiry } from "@/lib/validation/contact";

const MAX_ENQUIRIES_PER_WINDOW = 5;
const WINDOW_MS = 60_000;
/** Largest accepted enquiry payload; validated fields total well under this. */
const MAX_BODY_BYTES = 16 * 1024;
const recentSubmissions = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  if (recentSubmissions.size > 1000) {
    for (const [key, entry] of recentSubmissions) {
      if (entry.resetAt < now) recentSubmissions.delete(key);
    }
  }
  const entry = recentSubmissions.get(clientKey);
  if (!entry || entry.resetAt < now) {
    recentSubmissions.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ENQUIRIES_PER_WINDOW;
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, error: "Request blocked." }, { status: 403 });
  }

  const clientIp = extractClientIp(request);
  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { ok: false, error: "Too many enquiries submitted. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const parsed = await readJsonBodyWithLimit(request, MAX_BODY_BYTES);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: parsed.status });
  }
  const body = parsed.value;

  // Silently accept honeypot-triggered submissions without storing anything.
  if (isHoneypotTriggered(body)) {
    return NextResponse.json({
      ok: true,
      message: "Thank you. Our team has received your enquiry.",
    });
  }

  const validation = validateContactEnquiry(body);
  if (!validation.ok) {
    return NextResponse.json({ ok: false, error: validation.error }, { status: 400 });
  }

  try {
    const result = await insertEnquiryToSupabase({
      ...validation.data,
      clientIp,
    });

    if (!result.ok) {
      if (result.reason === "unconfigured") {
        return NextResponse.json(
          {
            ok: false,
            error: "Online enquiries are temporarily unavailable. Please reach us directly via WhatsApp or phone.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { ok: false, error: "Could not submit your enquiry right now. Please try again shortly." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Thank you. Our team has received your enquiry and will respond shortly.",
    });
  } catch (error) {
    console.error("[api/contact]", error);
    return NextResponse.json(
      { ok: false, error: "Could not submit your enquiry right now. Please try again shortly." },
      { status: 500 }
    );
  }
}
