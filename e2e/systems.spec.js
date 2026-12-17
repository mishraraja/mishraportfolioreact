const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const scenes = require("../src/studio/scenes.json");

test("Java Arcade, keyboard navigation and saved revision", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/java");
  await page.locator(".orbit-preview").scrollIntoViewIfNeeded();
  await expect(page.locator(".orbit-library a")).toHaveCount(4);
  await page.locator('.orbit-library a[href="/java/visual/agent"]').click();
  await page.getByRole("button", { name: "Next step" }).click();
  await expect(page.locator(".orbit-text h2")).toHaveText("Ask the model to plan");
  await page.locator('svg [role="button"]').first().press("Enter");
  await expect(page.locator(".orbit-text h2")).toHaveText("A question arrives");
  await page.locator(".orbit-primary").click();
  await expect(page.locator(".orbit-primary")).toContainText("Pause");
  await expect(page.locator(".orbit-stage animateMotion")).toHaveCount(0);
  await page.getByRole("button", {name:"Deny access"}).click();
  await expect(page.locator(".orbit-text h2")).toHaveText("Stop before the data store");
  await page.locator(".orbit-quiz button").nth(1).click();
  await expect(page.locator(".orbit-quiz strong")).toContainText("Correct");
  await page.reload();
  await expect(page.locator(".orbit-head")).toContainText("1 / 4 checks passed");
  const audit = await new AxeBuilder({ page }).include(".orbit-studio")
    .withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
  expect(audit.violations.map(v=>[v.id,v.nodes[0].failureSummary,v.nodes[0].target])).toEqual([]);
});

test("both outcomes of each walkthrough fit narrow screens", async ({ page }) => {
  await page.setViewportSize({width:320,height:740});
  for (const scene of scenes) {
    await page.goto("/"+scene.area+"/visual/"+scene.id);
    await expect(page.locator(".orbit-title h1")).toHaveText(scene.title);
    for (const path of [scene.normal, scene.alternate]) {
      if (path === scene.alternate) await page.locator(".orbit-switch").click();
      await page.locator(".orbit-ticks button").last().click();
      await expect(page.locator(".orbit-text h2")).toHaveText(path.at(-1)[2]);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    }
  }
});

test("playback follows the spoken step and stops on pause", async ({page}) => {
  await page.emulateMedia({ reducedMotion:"no-preference" });
  await page.addInitScript(() => {
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      value: class { constructor(text) { this.text = text; } }
    });
    Object.defineProperty(window, "speechSynthesis", { value:{
      speak(step) { window.currentSpeech = step; },
      cancel() { window.currentSpeech = null; }
    } });
  });
  await page.goto("/java/visual/agent");
  await page.getByLabel("Narrate on play").check();
  await page.getByLabel("Playback speed").selectOption("1.5");
  await page.locator(".orbit-primary").click();
  await expect.poll(()=>page.evaluate(()=>window.currentSpeech?.rate)).toBe(1.5);
  await expect(page.locator(".orbit-stage animateMotion")).toHaveCount(1);
  await page.evaluate(()=>window.currentSpeech.onend());
  await expect.poll(()=>page.evaluate(()=>window.currentSpeech?.text)).toContain("Ask the model to plan");
  await page.locator(".orbit-primary").click();
  await expect.poll(()=>page.evaluate(()=>window.currentSpeech)).toBeNull();
  await expect(page.locator(".orbit-stage animateMotion")).toHaveCount(0);
});

test("legacy walkthroughs open in the relevant Arcade",async({page})=>{
  await page.goto("/studio");
  await expect(page).toHaveURL(/\/java$/);
  await expect(page.locator('header a[href="/studio"]')).toHaveCount(0);
  for(const [area,id] of [["dsa","pairs"],["gate","cache"]]){
    await page.goto("/"+area);
    await page.locator(".orbit-preview").scrollIntoViewIfNeeded();
    await page.locator(".flow-actions button").last().click();
    await expect(page.locator(".orbit-preview .orbit-trace")).toContainText("2 /");
    await page.goto("/studio/"+id);
    await expect(page.locator(".orbit-head a").first()).toHaveAttribute("href","/"+area);
  }
});
