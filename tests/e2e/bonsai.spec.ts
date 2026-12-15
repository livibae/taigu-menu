import { expect, test } from "@playwright/test";

// Every Playwright test gets a fresh browser context = a fresh session, so each test below
// starts as a first visit. Assertions poll, never sleep, so timing can't make them flake.
const grow = (page: import("@playwright/test").Page) => page.evaluate(() => document.documentElement.dataset.grow ?? null);
const branchAnims = (page: import("@playwright/test").Page) =>
  page.locator(".edge-head-left").evaluate((el) => el.getAnimations().map((a) => (a as CSSAnimation).animationName));

test("header branches grow on the first visit, without delaying content", async ({ page }) => {
  await page.goto("/");
  // content is usable straight away, even while the branches are still growing
  await expect(page.getByRole("img", { name: "Taigu 大愚" })).toBeVisible();
  await page.getByRole("link", { name: "Desserts" }).click();
  await expect(page.getByText("Matcha tart", { exact: true })).toBeVisible();

  await expect.poll(() => grow(page)).toBe("play");
  expect(await branchAnims(page)).toContain("branch-grow");

  // side-edge branches are simply there: fully visible, never animated
  const edge = page.locator(".edge").first();
  await expect(edge).toHaveCSS("opacity", "1");
  expect(await edge.evaluate((el) => el.getAnimations().length)).toBe(0);
});

test("plays once per session: no replay on reload", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => grow(page)).toBe("play");
  await page.reload();
  expect(await grow(page)).toBeNull();
  expect(await branchAnims(page)).toEqual([]);
  await expect(page.locator(".edge-head-left")).toHaveCSS("opacity", "1");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("branches show immediately, no animation", async ({ page }) => {
    await page.goto("/");
    expect(await grow(page)).toBeNull();
    expect(await branchAnims(page)).toEqual([]);
    await expect(page.locator(".edge-head-left")).toHaveCSS("opacity", "1");
    await expect(page.locator(".edge-head-right")).toHaveCSS("opacity", "1");
  });
});
