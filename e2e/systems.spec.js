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

test("Mary follows the current step, speed, pause and branch", async ({page, browserName}) => {
  await page.emulateMedia({ reducedMotion:"no-preference" });
  await page.goto("/java/visual/agent");
  const audio = page.locator(".orbit-tools audio");
  const play = page.locator(".orbit-primary");
  const speed = page.getByLabel("Playback speed");
  const voice = page.getByLabel("Narrate on play");
  await expect(voice).toBeChecked();
  await expect(speed).toHaveValue("1");
  await expect(audio).not.toHaveAttribute("src", /.+/);
  await play.click();
  await expect(audio).toHaveAttribute("src", "/narration/mary/agent-steps-1.mp3");
  // The Windows WebKit port can advertise MP3 support without a media backend.
  // Verify the real fallback there, even if the OS advertises a speech voice.
  if (browserName==="webkit" && process.platform==="win32" &&
      await page.evaluate(()=>!window.AudioContext && !window.webkitAudioContext)) {
    await expect(page.locator(".orbit-note")).toContainText("Continuing with captions");
    await expect(voice).not.toBeChecked();
    await expect(play).toContainText("Pause");
    return;
  }
  await expect.poll(()=>audio.evaluate(a=>a.currentTime)).toBeGreaterThan(0.15);
  await expect(page.locator(".orbit-stage animateMotion")).toHaveCount(1);
  await play.click();
  await expect(audio).toHaveJSProperty("paused",true);
  const position = await audio.evaluate(a=>a.currentTime);
  await expect(page.locator(".orbit-stage animateMotion")).toHaveCount(0);
  await speed.selectOption("1.25");
  await play.click();
  await expect(audio).toHaveJSProperty("playbackRate",1.25);
  await expect(audio).toHaveJSProperty("preservesPitch",true);
  await expect.poll(()=>audio.evaluate(a=>a.currentTime)).toBeGreaterThan(position);
  await audio.evaluate(a=>{a.currentTime=a.duration-0.2;});
  await expect(page.locator(".orbit-text h2")).toHaveText("Ask the model to plan");
  await expect(audio).toHaveAttribute("src", "/narration/mary/agent-steps-2.mp3");
  await expect(audio).toHaveJSProperty("playbackRate",1.25);
  await page.locator(".orbit-switch").click();
  await expect(audio).toHaveJSProperty("paused",true);
  await play.click();
  await expect(audio).toHaveAttribute("src","/narration/mary/agent-alternate-1.mp3");
  await voice.uncheck();
  await expect(audio).toHaveJSProperty("paused",true);
  await expect(play).toContainText("Pause");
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

test("AWS uses Mary without system voices and falls back to captions on audio failure",async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(window,"speechSynthesis",{value:undefined});
  });
  await page.route("**/narration/mary/compute-steps-1.mp3",route=>route.abort());
  await page.goto("/java/aws");
  const audio=page.locator(".orbit-tools audio");
  await page.locator(".orbit-primary").click();
  await expect(audio).toHaveAttribute("src","/narration/mary/compute-steps-1.mp3");
  await expect(page.locator(".orbit-note")).toContainText("Continuing with captions");
  await expect(page.getByLabel("Narrate on play")).not.toBeChecked();
  await expect(page.locator(".orbit-primary")).toContainText("Pause");
});
