export interface ContactEnquiryPayload {
  fullName: string;
  phone: string;
  email: string;
  service: string;
  project?: string;
  message: string;
}

const PHONE_PATTERN = /^[0-9+() -]{7,20}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isHoneypotTriggered(body: unknown): boolean {
  if (!body || typeof body !== "object") return false;
  const value = (body as { website?: unknown }).website;
  return typeof value === "string" && value.trim().length > 0;
}

export function validateContactEnquiry(
  body: unknown
): { ok: true; data: ContactEnquiryPayload } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid enquiry payload." };
  }

  const record = body as Record<string, unknown>;
  const fullName = typeof record.fullName === "string" ? record.fullName.trim() : "";
  const phone = typeof record.phone === "string" ? record.phone.trim() : "";
  const email = typeof record.email === "string" ? record.email.trim() : "";
  const service = typeof record.service === "string" ? record.service.trim() : "";
  const project = typeof record.project === "string" ? record.project.trim() : "";
  const message = typeof record.message === "string" ? record.message.trim() : "";

  if (fullName.length < 2 || fullName.length > 120) {
    return { ok: false, error: "Please enter your full name (2–120 characters)." };
  }
  if (!PHONE_PATTERN.test(phone)) {
    return { ok: false, error: "Please enter a valid phone number." };
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!service || service.length > 120) {
    return { ok: false, error: "Please select a service." };
  }
  if (project.length > 120) {
    return { ok: false, error: "Invalid project selection." };
  }
  if (message.length < 10 || message.length > 2000) {
    return { ok: false, error: "Please enter a message (10–2000 characters)." };
  }

  return {
    ok: true,
    data: {
      fullName,
      phone,
      email,
      service,
      ...(project ? { project } : {}),
      message,
    },
  };
}
