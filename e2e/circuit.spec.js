const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

test("Circuit City follows scroll in both directions and respects motion preferences", async ({ page }) => {
  test.setTimeout(110000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?skipIntro=1");
  const scene = page.locator(".city-scene");
  const world = scene.locator(".city-world");
  const scroll = top => page.evaluate(y => window.scrollTo({ top: y, behavior: "instant" }), top);
  await expect(page.locator(".cosmos-solar")).toBeAttached();
  await expect(scene).toHaveAttribute("data-stop", "-1");
  await expect(page.locator(".city-steps li")).toHaveCount(4);
  const initial = await world.getAttribute("transform");
  const last = await page.locator(".city-steps").evaluate(node => node.getBoundingClientRect().bottom - innerHeight);
  await scroll(last);
  await expect(scene).toHaveAttribute("data-stop", "3");
  await expect(world).not.toHaveAttribute("transform", initial);
  await scroll(last + 140);
  await expect.poll(() => page.evaluate(() => {
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    return rect(".city-scene").bottom <= rect("#journey-end").top + 1 &&
      rect(".city-scene svg").bottom <= rect(".city-caption").top + 1;
  })).toBe(true);
  const start = await page.locator(".city-story").evaluate(el => el.getBoundingClientRect().top + scrollY);
  await scroll(start + (last - start) * .55);
  await expect(scene).toHaveAttribute("data-stop", /^(1|2)$/);
  await scroll(start - 500);
  await expect(scene).toHaveAttribute("data-stop", "-1");
  await expect(world).toHaveAttribute("transform", initial);
  await scroll(0);
  await page.getByRole("button", { name:"Pause ambient motion" }).click();
  await expect(scene).toHaveAttribute("data-static", "true");
  await page.getByRole("button", { name:"Resume ambient motion" }).click();
  await page.emulateMedia({ reducedMotion:"reduce" });
  await page.reload();
  await expect(scene).toHaveAttribute("data-static", "true");
  const still = await world.getAttribute("transform");
  await scroll(400);
  await expect(world).toHaveAttribute("transform", still);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  const report = await new AxeBuilder({page}).include("main").withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
  expect(report.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
});
