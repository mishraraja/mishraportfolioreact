const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

test("the solar system stays visible across palettes, motion settings and learning routes", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?skipIntro=1");
  const solar = page.locator(".cosmos-solar");
  const earth = solar.locator('[data-planet="Earth"]');
  await expect(solar).toBeVisible();
  await expect(solar.locator("[data-planet]")).toHaveCount(8);
  await expect(page.getByRole("group", { name: "The technology stack shown as a solar system" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Stack orbit", exact: true })).toHaveAttribute("aria-pressed", "true");
  const before = await earth.getAttribute("transform");
  await expect.poll(() => earth.getAttribute("transform")).not.toBe(before);
  await page.getByRole("button", { name: "Pause ambient motion" }).click();
  await expect(solar).toHaveAttribute("data-animated", "false");
  const paused = await earth.getAttribute("transform");
  await page.waitForTimeout(180);
  expect(await earth.getAttribute("transform")).toBe(paused);
  await expect(solar).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("cosmos-home.png") });
  const report = await new AxeBuilder({ page }).include("#home").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
  expect(report.violations).toEqual([]);
  await page.getByRole("button", { name: "Change colour theme" }).click();
  await page.getByRole("button", { name: "Theme: Light", exact: true }).click();
  await page.getByRole("button", { name: "Change colour theme" }).click();
  await expect(solar).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("solar-light.png") });
  for (const route of ["/java/simulator", "/dsa", "/learning"]) {
    await page.goto(route + "?skipIntro=1");
    await expect(solar).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "observatory");
    await expect(solar).toHaveAttribute("data-animated", "false");
  }
  await page.getByRole("button", { name: "Resume ambient motion" }).click();
  await expect(solar).toHaveAttribute("data-animated", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(solar).toHaveAttribute("data-animated", "false");
  await expect(solar).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1)).toBe(true);
});
