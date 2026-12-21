import { expect, test } from "@playwright/test";

function resolveOrigin(baseURL: string | undefined): string {
  return new URL(baseURL || "http://localhost:3000").origin;
}

test.describe("API & security checks", () => {
  test("homepage sends required security headers", async ({ request }) => {
    const response = await request.get("/");
    expect(response.status()).toBe(200);

    const headers = response.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBeTruthy();
    expect(headers["content-security-policy"]).toBeTruthy();
  });

  test("unauthenticated /admin redirects to /admin/login", async ({ page }) => {
    await page.goto("/admin", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("unauthenticated admin API calls return 401", async ({ request, baseURL }) => {
    const origin = resolveOrigin(baseURL);

    const projectsRes = await request.get("/api/admin/projects");
    expect(projectsRes.status()).toBe(401);

    const blogsRes = await request.post("/api/admin/blogs", {
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
      },
      data: { title: "Unauthorized E2E probe" },
    });
    expect(blogsRes.status()).toBe(401);
  });

  test("POST /api/contact rejects malformed JSON with 400", async ({ request, baseURL }) => {
    const origin = resolveOrigin(baseURL);

    const response = await request.fetch("/api/contact", {
      method: "POST",
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
      },
      data: "{not-valid-json",
    });
    expect(response.status()).toBe(400);
  });

  test("POST /api/contact rejects oversized payload (>16 KB) with 413", async ({
    request,
    baseURL,
  }) => {
    const origin = resolveOrigin(baseURL);
    const oversizedMessage = "x".repeat(18 * 1024);

    const response = await request.post("/api/contact", {
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
      },
      data: {
        name: "E2E Oversized",
        email: "e2e@example.com",
        phone: "9999999999",
        message: oversizedMessage,
      },
    });
    expect(response.status()).toBe(413);
  });

  test("POST /api/contact silently drops filled honeypot submissions", async ({
    request,
    baseURL,
  }) => {
    const origin = resolveOrigin(baseURL);

    const response = await request.post("/api/contact", {
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
      },
      data: {
        name: "E2E Honeypot Probe",
        email: "honeypot@example.com",
        phone: "9999999999",
        message: "This must never be stored.",
        website: "https://spam-bot.example",
      },
    });
    expect(response.status()).toBe(200);
    const payload = (await response.json()) as { ok?: boolean };
    expect(payload.ok).toBe(true);
  });

  test("invalid credentials on /admin/login return 401 and show error UI", async ({ page }) => {
    await page.goto("/admin/login", { waitUntil: "networkidle" });

    const authResponsePromise = page.waitForResponse(
      (res) => res.url().includes("/api/admin/auth") && res.request().method() === "POST"
    );

    await page.locator("#admin-username").fill("invalid-e2e-user");
    await page.locator("#admin-password").fill("invalid-e2e-password");
    await page.getByRole("button", { name: /sign in/i }).click();

    const authResponse = await authResponsePromise;
    expect(authResponse.status()).toBe(401);

    await expect(page.locator("#admin-login-error")).toBeVisible();
  });
});
