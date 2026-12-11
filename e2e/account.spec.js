const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

test("sign-in is the final header action and public pages avoid account setup boilerplate", async ({ page }, testInfo) => {
  for (const path of ["/", "/java", "/java/guide", "/java/simulator", "/dsa", "/learning", "/engineering"]) {
    await page.goto(path + "?skipIntro=1");
    const header = page.locator("header.nav");
    const signIn = header.getByRole("button", { name: "Sign in", exact: true });
    await expect(signIn).toBeVisible();
    await expect(header.locator(".nav__actions > :last-child")).toHaveClass("nav__account");
    await expect(signIn).not.toHaveAttribute("aria-haspopup");
    const [nav, button] = await Promise.all([header.boundingBox(), signIn.boundingBox()]);
    expect(nav.x + nav.width - button.x - button.width).toBeLessThan(22);
    for (const control of await header.locator("button:visible").all()) {
      const box = await control.boundingBox();
      expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await expect(page.locator("body")).not.toContainText(/Sign-in is optional|Google and Firebase handle sign-in|No account needed|Progress saved in your browser|Progress stays in this browser|Hand-built with React|No UI kit|no confetti library|no audio files|Independent portfolio|Saved only in this browser|does not claim mastery|No server involved/);
    expect(await page.getByRole("dialog").count()).toBe(0);
    if (path === "/") {
      const menuToggle = header.getByRole("button", { name: "Open menu", exact: true });
      if (await menuToggle.isVisible()) {
        const [menuBox, brandBox] = await Promise.all([menuToggle.boundingBox(), header.locator('.nav__brand').boundingBox()]);
        expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(brandBox.x);
        await menuToggle.click();
        const mobileMenu = page.getByRole('dialog', { name: 'Mobile navigation' });
        await expect(mobileMenu.getByRole('link', { name: /Resume access/ })).toHaveAttribute('href', /^mailto:contact@rajamishra.me/);
        await page.keyboard.press('Escape');
        await expect(mobileMenu).not.toBeVisible();
        await expect(menuToggle).toBeFocused();
        if (page.viewportSize().width <= 600) {
          await menuToggle.click();
          await mobileMenu.getByRole('button', { name: 'Open terminal', exact: true }).click();
          await expect(mobileMenu).not.toBeVisible();
          await expect(page.getByRole('dialog', { name: 'Interactive terminal' })).toBeVisible();
          await page.keyboard.press('Escape');
          await expect(menuToggle).toBeFocused();
        }
      }
      const report = await new AxeBuilder({ page }).include("header.nav").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(report.violations).toEqual([]);
      await page.screenshot({ path: testInfo.outputPath("homepage-sign-in.png") });
    }
  }
});
