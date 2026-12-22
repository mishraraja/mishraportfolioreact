const { test, expect } = require("@playwright/test");

test("Ask popup stays visible when portfolio motion is paused", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?skipIntro=1");
  await page.evaluate(() => document.documentElement.setAttribute("data-motion", "paused"));

  const launcher = page.getByRole("button", { name: "Ask about this site" });
  const button = await launcher.boundingBox();
  for (const label of await page.locator(".arrival__scene-index span, .arrival__orbit-caption").all()) {
    const box = await label.boundingBox();
    if (box && box.y + box.height > button.y && box.y < button.y + button.height) {
      expect(box.x + box.width).toBeLessThan(button.x);
    }
  }
  await launcher.click();

  const dialog = page.getByRole("dialog", { name: "Ask about this site" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS("opacity", "1");
  await expect(page.getByLabel("Your question")).toBeFocused();
});
