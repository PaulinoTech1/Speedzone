import { expect, test } from "@playwright/test";

test("homepage sections reveal once when scrolled into view", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const card = page.locator("#why-us .feature-card").first();
  await expect(card).not.toHaveClass(/scroll-motion-entered/);
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveClass(/scroll-motion-entered/);
  await page.locator("#hero-title").scrollIntoViewIfNeeded();
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveClass(/scroll-motion-entered/);
  await expect(card.getByRole("heading", { name: "Competitive prices" })).toBeVisible();
  await expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
  )).toBe(true);
});

test("inventory cards reveal without interfering with details links", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/inventory");
  const card = page.locator(".vehicle-grid .vehicle-card").first();
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveClass(/scroll-motion-entered/);
  await expect(card.getByRole("link", { name: "View details" })).toBeVisible();
});

test("reduced-motion visitors see the same content without animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const card = page.locator("#why-us .feature-card").first();
  await card.scrollIntoViewIfNeeded();
  await expect(card).not.toHaveClass(/scroll-motion-entered/);
  await expect(card.getByRole("heading", { name: "Competitive prices" })).toBeVisible();
  await expect(card).toHaveCSS("animation-name", "none");
  await expect(page.locator(".hero-actions")).toHaveCSS("animation-name", "none");
});
