import { expect, test, type Page } from "@playwright/test";

async function openBuilder(page: Page, drink: string) {
  await page.goto("/");
  await page.getByRole("button", { name: `Customise ${drink}` }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
}

test.describe("menu → builder → order (reduced motion)", () => {
  // Reduced motion skips the shake entirely, so nothing here waits on animation.
  test.use({ reducedMotion: "reduce" });

  test("menu loads with tabs and items", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Menu sections" })).toBeVisible();
    await expect(page.getByText("Matcha latte", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Food" }).click();
    await expect(page.getByText("Cold soba noodle and tempura")).toBeInViewport();
  });

  test("order a latte, edit, order again", async ({ page }) => {
    await openBuilder(page, "matcha latte");
    await page.getByRole("button", { name: "Order it" }).click();
    await expect(page.getByText("こんにちは! My order is")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Iced matcha latte" })).toBeVisible();
    // no shake on the painting under reduced motion
    expect(await page.locator(".b-order-stage .b-drink").evaluate((el) => el.getAnimations().length)).toBe(0);

    await page.getByRole("button", { name: "Edit drink" }).click();
    await page.getByRole("button", { name: "Order it" }).click();
    await expect(page.getByRole("heading", { name: "Iced matcha latte" })).toBeVisible();
  });

  test("frappe order lists milk and cream only", async ({ page }) => {
    await openBuilder(page, "matcha frappe");
    await page.getByRole("button", { name: "Order it" }).click();
    const rows = page.getByRole("list", { name: "Your choices" });
    await expect(rows).toContainText("Dairy milk");
    await expect(rows).toContainText("Whipped cream");
    await expect(rows).not.toContainText("sweet");
    await expect(rows).not.toContainText("+"); // no add-on prices; the total covers them
  });
});

test("shake and mix plays without blocking the order screen", async ({ page }) => {
  await openBuilder(page, "matcha latte");
  await page.getByRole("button", { name: "Order it" }).click();

  const painting = page.locator(".b-order-stage .b-drink");
  // Running on the painting, and the order details are already there while it plays.
  await expect.poll(() => painting.evaluate((el) => el.getAnimations().length)).toBe(1);
  await expect(page.getByRole("heading", { name: "Iced matcha latte" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Edit drink" })).toBeEnabled();

  // Wait for it to finish (~900 ms), then the painting is back at rest.
  await expect.poll(() => painting.evaluate((el) => el.getAnimations().length), { timeout: 3000 }).toBe(0);
  expect(await painting.evaluate((el) => getComputedStyle(el).willChange)).toBe("auto");

  // Replays on the next entry.
  await page.getByRole("button", { name: "Edit drink" }).click();
  await page.getByRole("button", { name: "Order it" }).click();
  await expect.poll(() => page.locator(".b-order-stage .b-drink").evaluate((el) => el.getAnimations().length)).toBe(1);
});
