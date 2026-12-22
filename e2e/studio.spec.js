const { explore, diagramView } = require("./learning-views.cjs");
const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const themes = require("../src/data/themes.json");
const value = (page, name) => page.getByRole("region", { name: "Current application state" }).getByText(name, { exact: true }).locator("..").locator("dd");

test("the theme choices have distinct brightness, remain readable and persist", async ({ page }, testInfo) => {
  test.setTimeout(150000);
  await page.goto("/?skipIntro=1");
  await expect(page.locator(".welcome__studio")).toBeVisible();
  await page.getByRole("button", { name: "Change colour theme" }).click();
  await page.emulateMedia({colorScheme:"light"});
  const backgrounds = [];
  for (const theme of themes) {
    await page.getByRole("button", { name: "Theme: " + theme.label, exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", theme.id);
    const palette = theme.id === "system" ? themes.find(t => t.id === "light") : theme;
    const expected = palette.background.match(/[a-f\d]{2}/gi).map((hex) => parseInt(hex, 16));
    await expect(page.locator("body")).toHaveCSS("background-color", `rgb(${expected.join(", ")})`);
    backgrounds.push(await page.locator("body").evaluate((node) => getComputedStyle(node).backgroundColor));
    const rect = await page.locator(".dock__palette").boundingBox();
    expect(rect.x).toBeGreaterThanOrEqual(0);
    expect(rect.x + rect.width).toBeLessThanOrEqual(page.viewportSize().width + 1);
  }
  expect(new Set(backgrounds).size).toBe(2);
  await page.getByRole("button", { name: "Theme: Dark", exact: true }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const report = await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(report.violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("new-home-dark.png") });
  const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  for (const key of konami) await page.keyboard.press(key);
  await expect(page.locator("html")).toHaveAttribute("data-retro", "on");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(10, 13, 5)");
  for (const key of konami) await page.keyboard.press(key);
  await expect(page.locator("html")).toHaveAttribute("data-retro", "off");
});

test("the beginner path opens a simulator, explains runtime and saves a review", async ({ page }, testInfo) => {
  await page.goto("/java?skipIntro=1");
  await page.getByRole("link", { name: "Start the guided simulator" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Java & Spring Boot Simulator" })).toBeVisible();
  await explore(page, "Explore GC");
  await expect(page.getByRole("heading", { name: "Return from the method" })).toBeVisible();
  await page.getByLabel("No. Both references still reach the same object.", { exact: true }).check();
  await page.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(page.locator(".simulator__quiz").getByRole("status")).toContainText("Correct");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("rm.reviews.v1"))["java-simulator:runtime"].attempts)).toBe(1);
  const report = await new AxeBuilder({ page }).include(".simulator").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(report.violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("runtime-simulator.png") });
});

test("request changes show rollback, partial writes and authentication failures", async ({ page }, testInfo) => {
  await page.goto("/java/simulator?chapter=request&skipIntro=1");
  await page.getByRole("button", { name: "Duplicate + transaction", exact: true }).click();
  await explore(page, "Explore Response");
  await expect(value(page, "HTTP response")).toHaveText("409");
  await expect(value(page, "Durable stock")).toHaveText("10");
  await expect(value(page, "Transaction")).toHaveText("Rolled back");
  await page.getByRole("button", { name: "Duplicate without transaction", exact: true }).click();
  await explore(page, "Explore Response");
  await expect(value(page, "Durable stock")).toHaveText("8");
  await page.getByLabel("Authenticated", { exact: true }).uncheck();
  await explore(page, "Explore Response");
  await expect(value(page, "HTTP response")).toHaveText("401");
  await expect(value(page, "Illustrative SQL statements")).toHaveText("0");
  await diagramView(page);
  await expect(page.getByRole("button", {name: /^Service\b/})).toBeDisabled();
  await page.getByRole("button", { name: "Successful order", exact: true }).click();
  await page.getByLabel("Quantity", { exact: true }).fill("0");
  await explore(page, "Explore Response");
  await expect(value(page, "HTTP response")).toHaveText("400");
  await page.getByRole("button", { name: "Successful order", exact: true }).click();
  await explore(page, "Explore Response");
  await expect(value(page, "HTTP response")).toHaveText("201");
  await expect(value(page, "Durable orders")).toHaveText("1");
  await expect(page.getByRole("button", { name: "Previous step", exact: false })).toBeEnabled();
  await expect(page.getByRole("button", { name: "Previous step", exact: false })).toHaveCSS("opacity", "1");
  const report = await new AxeBuilder({ page }).include(".simulator").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(report.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("request-simulator.png") });
});

test("missing beans stop startup and every focused chapter opens without errors", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/java/simulator?chapter=startup&skipIntro=1");
  await page.getByLabel("Provide the required repository bean").uncheck();
  await explore(page, "Explore Repository");
  await expect(value(page, "Application")).toHaveText("Startup failed");
  await diagramView(page);
  await expect(page.getByRole("button", {name: /^Ready\b/})).toBeDisabled();
  await page.getByLabel("Provide the required repository bean").check();
  await explore(page, "Explore Ready");
  await expect(value(page, "Application")).toHaveText("Ready");
  for (const chapter of ["Collections & identity", "Threads & shared state", "JPA & database queries", "Service failures", "Testing behavior", "Git & safe delivery"]) {
    const target = page.getByRole("navigation", { name: "Simulator chapters" }).getByRole("button", { name: chapter });
    await target.evaluate(node => node.scrollIntoView({block:"center", inline:"center", behavior:"instant"}));
    await target.click();
    await expect(page.getByRole("heading", { level: 2, name: chapter, exact: true })).toBeVisible();
    await expect(page.getByRole("region", { name: "Hands-on simulator" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("walkthrough playback honors reduced motion and cancels when switching chapters", async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/java/simulator?skipIntro=1");
  await page.getByRole("button", { name: "Play walkthrough", exact: true }).click();
  await expect(page.getByRole("button", {name:"Pause walkthrough",exact:true})).toBeVisible();
  const scrollBefore = await page.evaluate(() => scrollY);
  await page.clock.fastForward(8100);
  await expect(page.getByRole("heading", { name: "Compile source to class files", exact: true })).toBeVisible({ timeout: 12000 });
  expect(await page.evaluate(() => scrollY)).toBe(scrollBefore);
  await page.getByRole("navigation", { name: "Simulator chapters" }).getByRole("button", { name: /Spring startup/ }).click();
  await expect(page.getByRole("heading", { name: "Run the Spring Boot entry point", exact: true })).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: "Play walkthrough", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Next step", exact: false }).click();
  await expect(page.getByRole("heading", { name: "Read configuration and discover components", exact: true })).toBeVisible();
});
