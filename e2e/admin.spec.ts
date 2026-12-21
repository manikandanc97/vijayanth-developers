import { expect, test } from "@playwright/test";

const adminUsername = process.env.TEST_ADMIN_USERNAME;
const adminPassword = process.env.TEST_ADMIN_PASSWORD;
const hasAdminCreds = Boolean(adminUsername && adminPassword);

const ADMIN_ROUTES = [
  "/admin",
  "/admin/home",
  "/admin/about",
  "/admin/services",
  "/admin/projects",
  "/admin/gallery",
  "/admin/careers",
  "/admin/blogs",
  "/admin/header-footer",
  "/admin/settings",
] as const;

test.describe("Admin CMS flows (non-destructive)", () => {
  test.skip(
    !hasAdminCreds,
    "Set TEST_ADMIN_USERNAME and TEST_ADMIN_PASSWORD to run authenticated /admin E2E tests."
  );

  test("login, cookie/storage security, route smoke check, edit/cancel flow, and logout", async ({
    page,
    context,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    // 1. Sign in via /admin/login -> redirect to /admin.
    await page.goto("/admin/login", { waitUntil: "networkidle" });
    await page.locator("#admin-username").fill(adminUsername!);
    await page.locator("#admin-password").fill(adminPassword!);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/admin$/);

    // 2. Auth storage security verification.
    const localStorageKeys = await page.evaluate(() => Object.keys(window.localStorage));
    const suspiciousKeys = localStorageKeys.filter((key) =>
      /token|jwt|auth|session|secret|password/i.test(key)
    );
    expect(suspiciousKeys, "No auth/JWT/session tokens in localStorage").toEqual([]);

    const cookies = await context.cookies();
    const sessionCookie = cookies.find((cookie) => cookie.name === "vd_admin_session");
    expect(sessionCookie, "Session cookie exists").toBeDefined();
    expect(sessionCookie?.httpOnly, "Session cookie is HttpOnly").toBe(true);

    // 3. Smoke check all admin routes.
    for (const route of ADMIN_ROUTES) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(new RegExp(`${route.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
      await expect(page.locator("main")).toBeVisible();
    }

    // 4. Non-destructive Edit Mode -> Sticky Action Bar -> Cancel flow.
    await page.goto("/admin/home", { waitUntil: "domcontentloaded" });
    const editButton = page.getByRole("button", { name: "Edit Section" });
    await expect(editButton).toBeVisible();
    await editButton.click();

    const saveButton = page.getByRole("button", { name: "Save Changes" });
    const cancelButton = page.getByRole("button", { name: "Cancel" });
    await expect(saveButton).toBeVisible();
    await expect(cancelButton).toBeVisible();

    await cancelButton.click();
    const discardDialog = page.getByRole("alertdialog");
    if (await discardDialog.isVisible()) {
      await discardDialog.getByRole("button", { name: /discard/i }).click();
    }
    await expect(editButton).toBeVisible();

    // 5. Logout -> ConfirmDialog -> Sign Out -> redirect to /admin/login.
    const logoutButton = page.getByRole("button", { name: "Log out" });
    await logoutButton.click();

    const logoutDialog = page.getByRole("alertdialog");
    await expect(logoutDialog).toBeVisible();
    await expect(
      logoutDialog.getByText(/sign out of vijayanth content studio/i)
    ).toBeVisible();

    await logoutDialog.getByRole("button", { name: "Sign Out" }).click();
    await expect(page).toHaveURL(/\/admin\/login/);

    expect(pageErrors, "Uncaught admin page errors").toEqual([]);
    expect(consoleErrors, "Admin console errors").toEqual([]);
  });
});
