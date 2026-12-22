const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

test("the shared navigation and footer work on deep links and at home", async ({ page }) => {
  await page.goto("/java/aws?skipIntro=1");
  const header = page.locator("header.nav");
  const footer = page.locator("footer.footer");
  await expect(page.locator(".aws-course h1")).toBeVisible();
  const audit = await new AxeBuilder({ page })
    .include("header.nav").include("footer.footer").include(".site-chat-launch")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(audit.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);

  const mobile = header.getByRole("button", { name: "Open menu" });
  const menu = await mobile.isVisible() ? page.locator("#mobile-navigation") : header.locator(".nav__links");
  if (await mobile.isVisible()) await mobile.click();
  await expect(menu.locator('[aria-current="page"]')).toHaveText("Java Arcade");
  const links = await menu.locator("a").evaluateAll(items => items
    .filter(item => item.getAttribute("href").startsWith("/"))
    .map(item => [item.getAttribute("href"), item.textContent.trim()]));
  expect(links).toHaveLength(6);
  for (const [href, label] of links) {
    await expect(footer.locator('a[href="' + href + '"]')).toHaveText(label);
  }
  await menu.getByRole("link", { name: "Work" }).click();
  await expect(page).toHaveURL(/\/#projects$/);
  await expect(page.locator("#projects")).toBeInViewport();
  // Scroll through the deferred home sections before interacting with the footer.
  const about = footer.getByRole("link", { name: "About" });
  await expect.poll(() => about.evaluate(link => {
    link.scrollIntoView({ block: "center", behavior: "instant" });
    const rect = link.getBoundingClientRect();
    return document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2) === link;
  })).toBe(true);
  await about.click();
  await expect(page).toHaveURL(/\/#about$/);
  await expect(page.locator("#about")).toBeInViewport();
  await footer.locator(".footer__brand").click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});
