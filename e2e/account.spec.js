const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

test("homepage header opens a readable account dialog and restores focus on close", async ({ page }, testInfo) => {
  await page.goto("/?skipIntro=1");
  const signIn = page.locator("header.nav").getByRole("button", { name: "Sign in", exact: true });
  await expect(signIn).toBeVisible();
  const bounds = await signIn.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(page.viewportSize().width);
  for (const control of await page.locator("header.nav button:visible").all()) {
    const box = await control.boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await signIn.click();
  const dialog = page.getByRole("dialog", { name: "Your account" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Google sign-in" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close account" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Close account" })).toBeFocused();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  const report = await new AxeBuilder({ page }).include(".account-dialog").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(report.violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("homepage-account.png") });
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(signIn).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await page.goto("/java/simulator?skipIntro=1");
  await page.locator("header.nav").getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Close account" }).click();
  await expect(dialog).not.toBeVisible();
});
