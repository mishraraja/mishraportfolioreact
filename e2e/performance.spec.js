const { test, expect } = require("@playwright/test");

test("pointer movement and exam ticks avoid unrelated work", async ({ page, browserName, isMobile }) => {
  test.skip(browserName !== "chromium" || isMobile, "The magnetic contact link requires a fine pointer.");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?skipIntro=1");
  const sky = page.locator(".cosmos-solar");
  await expect(sky).toHaveAttribute("data-animated", "true");
  await expect(page.locator("#contact")).not.toBeInViewport();
  const reads = await page.evaluate(async () => {
    const contact = document.getElementById("contact");
    const bounds = Element.prototype.getBoundingClientRect;
    let count = 0;
    Element.prototype.getBoundingClientRect = function () {
      if (contact.contains(this)) count++;
      return bounds.call(this);
    };
    try {
      for (let i = 0; i < 20; i++) {
        window.dispatchEvent(new PointerEvent("pointermove", { clientX: 30 + i, clientY: 200 }));
        await new Promise(requestAnimationFrame);
      }
      return count;
    } finally { Element.prototype.getBoundingClientRect = bounds; }
  });
  expect(reads).toBe(0);

  await page.goto("/gate/test/mock-1?skipIntro=1");
  await page.getByRole("checkbox", { name: /I have read the instructions/ }).check();
  await page.getByRole("button", { name: /Start Mock 01/ }).click();
  await expect(sky).toHaveAttribute("data-animated", "false");
  const timer = page.getByRole("timer").locator("strong");
  const initial = await timer.textContent();
  await page.evaluate(() => {
    window.examReads = 0;
    const read = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key) {
      if (key === "rm.gate.v1") window.examReads++;
      return read.call(this, key);
    };
  });
  await expect(timer).not.toHaveText(initial);
  expect(await page.evaluate(() => window.examReads)).toBe(0);
});

test("slow simulator loading keeps the footer below the viewport", async ({ page }) => {
  let resume;
  const ready = new Promise(resolve => { resume = resolve; });
  await page.route("**/assets/Simulator-*.js", async route => {
    await ready;
    await route.continue();
  });
  try {
    await page.goto("/java/simulator", { waitUntil: "commit" });
    await expect(page.getByText("Loading simulator...", { exact: true })).toBeVisible();
    const footer = page.locator("footer.footer");
    await expect(footer).toBeAttached();
    await expect(footer).not.toBeInViewport();
  } finally {
    resume();
  }
  await expect(page.getByRole("button", { name: "Restart walkthrough" })).toBeVisible();
});
