import { expect, test, type Page } from "@playwright/test";

const PUBLIC_ROUTES = [
  "/",
  "/about",
  "/services/real-estate",
  "/services/plotted-development",
  "/services/residential-construction",
  "/services/apartment-sales",
  "/projects",
  "/projects/vruksha-garden",
  "/gallery",
  "/careers",
  "/blogs",
  "/contact",
] as const;

const OVERFLOW_ROUTES = ["/", "/projects", "/blogs", "/contact"] as const;

const SERVICE_PATHS = [
  "/services/real-estate",
  "/services/plotted-development",
  "/services/residential-construction",
  "/services/apartment-sales",
] as const;

function trackRuntimeErrors(page: Page) {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];

  page.on("pageerror", (error) => {
    pageErrors.push(error.message);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });

  return { pageErrors, consoleErrors };
}

async function waitForPreloaderDismissed(page: Page) {
  const preloader = page.getByRole("status", { name: "Loading Vijayanth Developers" });
  await expect(preloader).toHaveCount(0, { timeout: 6_000 });
}

test.describe("Public website", () => {
  test("all public routes return 200, dismiss preloader, and have zero runtime errors", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const { pageErrors, consoleErrors } = trackRuntimeErrors(page);

    for (const route of PUBLIC_ROUTES) {
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status(), `HTTP status for ${route}`).toBe(200);
      await waitForPreloaderDismissed(page);
    }

    expect(pageErrors, "Uncaught page errors").toEqual([]);
    expect(consoleErrors, "Console errors").toEqual([]);
  });

  test("services dropdown opens and lists all 4 services", async ({ page, isMobile }) => {
    test.skip(Boolean(isMobile), "Desktop dropdown navigation test");

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await waitForPreloaderDismissed(page);

    const servicesButton = page
      .getByRole("navigation", { name: "Primary Navigation" })
      .getByRole("button", { name: /services/i });
    await servicesButton.click();
    await expect(servicesButton).toHaveAttribute("aria-expanded", "true");

    const dropdownId = await servicesButton.getAttribute("aria-controls");
    expect(dropdownId).toBeTruthy();

    const dropdown = page.locator(`#${dropdownId}`);
    await expect(dropdown).toBeVisible();

    for (const servicePath of SERVICE_PATHS) {
      await expect(dropdown.locator(`a[href="${servicePath}"]`)).toBeVisible();
    }
  });

  test("/projects category filter pills work cleanly", async ({ page }) => {
    const { pageErrors, consoleErrors } = trackRuntimeErrors(page);
    await page.goto("/projects", { waitUntil: "domcontentloaded" });
    await waitForPreloaderDismissed(page);

    const filterButtons = page.locator('[role="group"] button[aria-pressed]');
    const pillCount = await filterButtons.count();
    expect(pillCount).toBeGreaterThanOrEqual(4);

    // Click each filter pill and confirm aria-pressed toggles cleanly.
    for (let i = 1; i < pillCount; i += 1) {
      const pill = filterButtons.nth(i);
      await pill.click();
      await expect(pill).toHaveAttribute("aria-pressed", "true");
    }

    // Return to "All".
    await filterButtons.first().click();
    await expect(filterButtons.first()).toHaveAttribute("aria-pressed", "true");

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("/gallery lightbox opens on image click and closes cleanly", async ({ page }) => {
    await page.goto("/gallery", { waitUntil: "domcontentloaded" });
    await waitForPreloaderDismissed(page);

    const firstCard = page.locator('button[aria-controls="gallery-page-lightbox"]').first();
    await expect(firstCard).toBeVisible();
    await firstCard.click();

    const lightbox = page.locator("#gallery-page-lightbox");
    await expect(lightbox).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(lightbox).toBeHidden();
  });

  test("/blogs category tabs filter articles and article detail has single H1 + TOC", async ({
    page,
  }) => {
    await page.goto("/blogs", { waitUntil: "domcontentloaded" });
    await waitForPreloaderDismissed(page);

    const tabs = page.getByRole("tab");
    const tabCount = await tabs.count();
    expect(tabCount).toBeGreaterThanOrEqual(2);

    // Switch to second category tab and back to All.
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await tabs.first().click();
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");

    // Click the first article link to open /blogs/[slug].
    const firstArticleLink = page.locator('article a[href^="/blogs/"]').first();
    const targetHref = await firstArticleLink.getAttribute("href");
    expect(targetHref).toBeTruthy();

    await firstArticleLink.click();
    await page.waitForURL(new RegExp(`${targetHref}$`));
    await waitForPreloaderDismissed(page);

    // Single H1 (no duplicate title).
    await expect(page.locator("h1")).toHaveCount(1);

    // Table of Contents nav for structured articles.
    const toc = page.getByRole("navigation", { name: "In this article" });
    if ((await toc.count()) > 0) {
      await expect(toc).toBeVisible();
    }
  });

  test("branded 404 page returns 404 with working home link", async ({ page }) => {
    const response = await page.goto("/this-page-does-not-exist-e2e", {
      waitUntil: "domcontentloaded",
    });
    expect(response?.status()).toBe(404);
    await waitForPreloaderDismissed(page);

    await expect(page.getByRole("heading", { level: 1, name: /could not be found/i })).toBeVisible();
    const homeLink = page.getByRole("link", { name: /back to home/i });
    await expect(homeLink).toBeVisible();
    await homeLink.click();
    await page.waitForURL(/\/$/);
  });

  test("no horizontal overflow on key public routes", async ({ page }) => {
    for (const route of OVERFLOW_ROUTES) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await waitForPreloaderDismissed(page);

      const { scrollWidth, innerWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(scrollWidth, `Horizontal overflow on ${route}`).toBeLessThanOrEqual(innerWidth);
    }
  });
});
