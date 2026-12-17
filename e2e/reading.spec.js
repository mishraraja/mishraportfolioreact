const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

async function fits(page, locator) {
  const box = await locator.boundingBox();
  const nav = await page.locator("header.nav").boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(nav.y + nav.height - 1);
  expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize().height + 1);
  expect(box.x).toBeGreaterThanOrEqual(-1);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width + 1);
}

test("lesson Next starts at the new content and keeps its actions in view", async ({ page }) => {
  await page.goto("/java/core-java");
  const card = page.locator(".concept").filter({ hasText: "Wrappers, autoboxing" });
  await card.locator(".concept__head").click();
  await card.locator(".concept__next").click();
  await expect(card.getByRole("tab", { name: /How it works/ })).toHaveAttribute("aria-selected", "true");
  await expect(card.getByRole("tabpanel")).toBeFocused();
  await fits(page, card.locator(".concept__body"));
  await fits(page, card.locator(".concept__foot"));
  await card.getByRole("tabpanel").evaluate(node => { node.scrollTop = node.scrollHeight; });
  await card.locator(".concept__next").click();
  await expect(card.getByRole("tabpanel")).toBeFocused();
  expect(await card.getByRole("tabpanel").evaluate(node => node.scrollTop)).toBe(0);
  await fits(page, card.locator(".concept__foot"));
});

test("simulator keeps the selected content and playback together at normal zoom", async ({ page }, info) => {
  const sizes = info.project.name === "chromium-desktop" ? [[1280,600],[1366,650],[1440,800],[768,1024],[1024,768],[844,390]] : [[page.viewportSize().width,page.viewportSize().height]];
  for (const [width,height] of sizes) {
    await page.setViewportSize({width,height});
    await page.goto("/java/simulator");
    await page.getByRole("button", { name: "Restart walkthrough" }).click();
    await page.getByRole("button", { name: /Next step/ }).click();
    await fits(page, page.locator(".simulator__studio"));
    await fits(page, page.locator(".simulator__controls"));
    await expect(page.locator(".simulator__readout")).toContainText("Compile");
    const diagram = page.getByRole("button", { name: "Diagram", exact: true });
    if (await diagram.isVisible()) await diagram.click();
    await page.getByRole("button", { name: "Explore GC", exact: true }).click();
    await fits(page, page.locator(".simulator__controls"));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
  await page.screenshot({path:info.outputPath("learning-workspace.png")});
});

test("DSA navigation returns to its visualization with controls visible", async ({ page }) => {
  await page.goto("/dsa/two-sum");
  await page.getByRole("button", { name: "Next step", exact: true }).click();
  await fits(page, page.locator(".player__workspace"));
  await fits(page, page.locator(".player__controls"));
  for (const button of await page.locator(".player__controls button").all()) await fits(page, button);
  await page.getByRole("button", { name: "Jump to the end" }).click();
  await fits(page, page.locator(".player__controls"));
  await page.goto("/dsa/learn/interview");
  await page.getByRole("button", { name: /Next phase/ }).click();
  await expect(page.getByRole("tabpanel")).toBeFocused();
  await fits(page,page.locator(".phase-detail__nav"));
  const box = await page.getByRole("tabpanel").boundingBox();
  expect(box.y).toBeLessThan(120);
});

test("guide stages, lab steps and quiz rounds bring their updated content into view", async ({page}) => {
  await page.goto("/java/guide");
  await page.getByRole("button",{name:"Next stage",exact:true}).click();
  await expect(page.locator(".jguide-stage-detail")).toBeFocused();
  await fits(page,page.locator(".jguide-stage-detail"));
  await fits(page,page.locator(".jguide-pager"));
  await page.locator(".jguide-pager").getByRole("button",{name:/Next/}).click();
  await expect(page.locator(".jguide-stage-detail")).toContainText("Stage 03");
  await fits(page,page.locator(".jguide-pager"));
  await page.goto("/java/lab/request-journey");
  await page.getByRole("button",{name:/Next hop/}).click();
  await fits(page,page.locator(".lab-workspace"));
  await fits(page,page.locator(".lab-workspace__controls"));
  await page.goto("/java/lab/isolation");
  await page.getByRole("button",{name:/Next statement/}).click();
  await fits(page,page.locator(".lab-workspace__controls"));
  const feedback = await page.locator(".lab-say").boundingBox();
  expect(feedback.y).toBeGreaterThan(60);
  expect(feedback.y).toBeLessThan(160);
  await page.goto("/java/core-java");
  await page.getByRole("button",{name:/Fight the boss/}).click();
  await page.locator(".boss__opt").first().click();
  await page.getByRole("button",{name:/Next question/}).click();
  await expect(page.locator(".boss--playing")).toBeFocused();
  expect((await page.locator(".boss--playing").boundingBox()).y).toBeLessThan(120);
});

test("header streak changes from complete to maintain to missed across calendar days", async ({ page }) => {
  await page.clock.install({time:new Date("2026-12-11T12:00:00Z")});
  await page.addInitScript(() => localStorage.setItem("rm.activity.v2",JSON.stringify({timeZone:"Asia/Calcutta",days:["2026-12-10","2026-12-11"],recent:[]})));
  await page.goto("/?skipIntro=1");
  const flame = page.locator(".streak__trigger");
  await expect(flame).toHaveAccessibleName("Learning reminders and progress. 2 day streak. Daily goal complete");
  await flame.click();
  const panel = page.getByRole("region", { name: "Daily streak" });
  await expect(panel).toContainText("Best: 2");
  await fits(page,panel);
  const report = await new AxeBuilder({page}).include("header.nav").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
  expect(report.violations).toEqual([]);
  await page.clock.setSystemTime(new Date("2026-12-12T12:00:00Z"));
  await page.clock.runFor(15001);
  await expect(flame).toHaveAccessibleName("Learning reminders and progress. 2 day streak. Keep your streak going");
  await expect(panel).toContainText("maintain your streak");
  await page.clock.setSystemTime(new Date("2026-12-13T12:00:00Z"));
  await page.clock.runFor(15001);
  await expect(flame).toHaveAccessibleName("Learning reminders and progress. 0 day streak. Start a new streak");
  await expect(panel).toContainText("You missed a day");
  await expect(panel).toContainText("Best: 2");
  await page.keyboard.press("Escape");
  await expect(panel).not.toBeVisible();
  await expect(flame).toBeFocused();
});
