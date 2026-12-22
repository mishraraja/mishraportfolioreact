const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

test("design lab accounts for load, failures, recovery and routing", async ({ page }) => {
  await page.goto("/java?skipIntro=1");
  await page.getByRole("link", { name: /^System design playground/i }).click();
  const lab = page.locator(".sd-lab");
  const choose = name => lab.getByRole("button", { name, exact: true }).click();
  const metrics = lab.getByRole("status").locator("b");
  await expect(metrics).toHaveText(["3000", "0", "33 ms"]);
  await choose("Traffic spike");
  await expect(metrics.nth(0)).toHaveText("4500");
  await lab.getByLabel("Spring Boot replicas").press("End");
  await expect(metrics.nth(0)).toHaveText("9200");
  await lab.getByLabel("Cache hit rate").press("End");
  await expect(metrics.nth(0)).toHaveText("10000");
  await lab.getByLabel("Connect Redis").uncheck();
  await expect(metrics.nth(0)).toHaveText("1200");
  await choose("Database outage");
  await expect(metrics.nth(0)).toHaveText("2400");
  await choose("Restore failed component");
  await expect(metrics.nth(0)).toHaveText("3000");
  await choose("Consumer stopped");
  await expect(lab.locator(".sd-map")).toContainText("3000 waiting");
  await lab.getByLabel("Send read events to Kafka").uncheck();
  await expect(lab.locator(".sd-map")).toContainText("Detached");
  await choose("Server crash");
  await expect(metrics.nth(0)).toHaveText("1500");
  await choose("Slow network");
  await expect(metrics.nth(2)).toHaveText("213 ms");
  await choose("Reset lab");
  const node = lab.locator(".sd-map button").first();
  const initial = await node.boundingBox();
  await node.press("Enter");
  await expect.poll(async () => (await node.boundingBox()).x).toBeGreaterThan(initial.x);
  if (page.viewportSize().width > 900) {
    const target = lab.locator(".sd-map button").nth(1);
    await node.dragTo(target);
    await expect.poll(async () => (await node.boundingBox()).x).toBeCloseTo(initial.x, 0);
  }
  await expect(lab.locator("audio")).toHaveAttribute("src", "/narration/design/normal.mp3");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const audit = await new AxeBuilder({page}).include(".sd-lab").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
  expect(audit.violations.map(v => [v.id, v.nodes[0].failureSummary])).toEqual([]);
});
