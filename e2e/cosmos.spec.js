const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

test("returning from an arcade reconnects section tracking and pauses distant orbits", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/gate?skipIntro=1");
  await page.locator(".nav__brand").click();
  const sky = page.locator(".cosmos-solar");
  await expect(page.locator("#home")).toBeVisible();
  await page.locator("#projects").evaluate(node => node.scrollIntoView({ behavior: "instant" }));
  await expect(page.locator('.nav__links [href="/#projects"]')).toHaveClass(/nav__link--active/);
  await expect(sky).toHaveAttribute("data-animated", "false");
  await expect(sky.locator("[data-technology]")).toHaveCount(6);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(sky).toHaveAttribute("data-animated", "true");
});

test("orbit labels fade before reading content overlaps and return when scrolling back", async ({ page }, testInfo) => {
  await page.goto("/?skipIntro=1");
  await expect(page.locator('.arrival__sky-boundary')).toBeAttached();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('html')).toHaveAttribute('data-solar-stage', 'opening');
  await expect(page.locator('.cosmos-solar__label').first()).toHaveCSS('opacity', '1');
  // Just beyond the sticky boundary, while the original sky is still visible:
  // the previous implementation did not fade until its bottom left the screen.
  await page.evaluate(() => {
    const marker = document.querySelector('.arrival__sky-boundary').getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + marker.top - 80, behavior: 'instant' });
  });
  await expect(page.locator('html')).toHaveAttribute('data-solar-stage', 'reading');
  await expect(page.locator('.cosmos-solar__label').first()).toHaveCSS('opacity', '0');
  await expect(page.locator('.cosmos-solar')).toHaveCSS('opacity', '0.18');
  expect(await page.locator('.arrival__space').evaluate(node => node.getBoundingClientRect().bottom)).toBeGreaterThan(96);
  // Stop at the reported problem area, rather than checking only far down-page.
  await page.evaluate(() => window.scrollTo({ top: window.scrollY + document.querySelector('.arrival__stack').getBoundingClientRect().top - 240, behavior: 'instant' }));
  await expect(page.locator('.arrival__technology-info:visible')).toBeVisible();
  await expect(page.locator('.cosmos-solar__label').first()).toHaveCSS('opacity', '0');
  expect(await page.locator('.arrival__reading').evaluate(node => getComputedStyle(node).backgroundColor)).toMatch(/0\.96\)/);
  await page.screenshot({ path: testInfo.outputPath('readable-stack.png') });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(page.locator('html')).toHaveAttribute('data-solar-stage', 'opening');
  await expect(page.locator('.cosmos-solar__label').first()).toHaveCSS('opacity', '1');
});

test("the solar background scrolls continuously without layout rewrites or size jumps", async ({ page }, testInfo) => {
  await page.goto("/?skipIntro=1");
  await expect(page.locator('.arrival__space')).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--sky-height'))).not.toBe('');
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => {
    const scene = document.querySelector('.cosmos-solar').getBoundingClientRect();
    const space = document.querySelector('.arrival__space').getBoundingClientRect();
    return Math.max(Math.abs(scene.top-Math.max(72,space.top)),Math.abs(scene.height-space.height));
  })).toBeLessThan(.1);
  const metrics = await page.evaluate(async () => {
    const solar = document.querySelector('.cosmos-solar');
    let rootWrites = 0, maxJump = 0, maxSizeChange = 0, pinnedTop;
    let last = solar.getBoundingClientRect();
    const observer = new MutationObserver(records => { rootWrites += records.length; });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    const positions = [...Array.from({length:71},(_,i) => i*20), ...Array.from({length:70},(_,i) => 1380-i*20)];
    for (const y of positions) {
      window.scrollTo({top:y,behavior:'instant'});
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      const box = solar.getBoundingClientRect();
      maxJump = Math.max(maxJump, Math.abs(box.top-last.top));
      maxSizeChange = Math.max(maxSizeChange, Math.abs(box.height-last.height));
      if (y === 1400) pinnedTop = box.top;
      last = box;
    }
    observer.disconnect();
    return { rootWrites, maxJump, maxSizeChange, pinnedTop };
  });
  await testInfo.attach('solar-scroll-metrics', { body: JSON.stringify(metrics), contentType: 'application/json' });
  expect(metrics.rootWrites).toBe(0);
  expect(metrics.maxJump).toBeLessThanOrEqual(21);
  expect(metrics.maxSizeChange).toBeLessThan(.1);
  expect(metrics.pinnedTop).toBeCloseTo(72,0);
  await expect(page.locator('.cosmos-solar')).toHaveCount(1);
  await expect(page.locator('.cosmos-solar')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1)).toBe(true);
});

test("the technology universe and falling comets respect palettes, motion settings and routes", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?skipIntro=1");
  const solar = page.locator(".cosmos-solar");
  const java = solar.locator('[data-technology="java"]');
  const comets = page.locator('.cosmos-comets');
  await expect(solar).toBeVisible();
  await expect(solar.locator("[data-technology]")).toHaveCount(6);
  await expect(solar.locator('.cosmos-solar__ring')).toHaveCount(1);
  await expect(solar.locator('.cosmos-solar__sun')).toHaveCount(1);
  expect(await solar.locator('[data-technology]').evaluateAll(nodes => nodes.map(node => node.dataset.technology))).toEqual(["java", "spring", "postgres", "kafka", "aws", "react"]);
  await expect(solar).toContainText("JVM");
  await expect(solar).toContainText("Spring Boot");
  await expect(solar).not.toContainText(/Mercury|Venus|Earth|Saturn|Neptune/);
  await expect(comets.locator('.cosmos-comet')).toHaveCount(4);
  await expect(comets).toHaveAttribute('data-animated', 'true');
  expect(await page.locator('.arrival__byline').evaluate(node => parseFloat(getComputedStyle(node).fontSize))).toBeLessThanOrEqual(24);
  await expect(page.locator('.welcome__universe')).toHaveCount(0);
  await page.locator(".orbit-passage").evaluate(el=>{
    const track=el.parentElement;
    const start=scrollY+track.getBoundingClientRect().top-parseFloat(getComputedStyle(el).top);
    window.scrollTo({top:start+(track.offsetHeight-el.offsetHeight)*.58,behavior:"instant"});
  });
  await expect(page.locator('.arrival__technology-info:visible h2')).toContainText("Kafka");
  await expect(solar.locator('[data-technology="kafka"]')).toHaveAttribute("data-selected", "true");
  const before = await java.getAttribute("transform");
  await expect.poll(() => java.getAttribute("transform")).not.toBe(before);
  await page.getByRole("button", { name: "Pause ambient motion" }).click();
  await expect(solar).toHaveAttribute("data-animated", "false");
  await expect(comets).toHaveAttribute('data-animated', 'false');
  await expect(comets.locator('.cosmos-comet').first()).toHaveCSS('animation-play-state', 'paused');
  const paused = await java.getAttribute("transform");
  await page.waitForTimeout(180);
  expect(await java.getAttribute("transform")).toBe(paused);
  await expect(solar).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("cosmos-home.png") });
  const report = await new AxeBuilder({ page }).include("#home").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
  expect(report.violations).toEqual([]);
  await page.getByRole("button", { name: "Change colour theme" }).click();
  await page.getByRole("button", { name: "Theme: Light", exact: true }).click();
  await page.getByRole("button", { name: "Change colour theme" }).click();
  await expect(solar).toHaveCount(1);
  await expect(page.locator(".city-scene")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("minimal.png") });
  const lightReport = await new AxeBuilder({ page }).include("#home").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
  expect(lightReport.violations).toEqual([]);
  for (const route of ["/java/simulator", "/dsa", "/learning"]) {
    await page.goto(route + "?skipIntro=1");
    await expect(page.locator(".cosmos")).toBeAttached();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(solar).toHaveCount(1);
  }
  await page.getByRole("button", { name: "Change colour theme" }).click();
  await page.getByRole("button", { name: "Theme: Dark", exact: true }).click();
  await page.getByRole("button", { name: "Change colour theme" }).click();
  await expect(solar).toHaveAttribute("data-animated", "false");
  await page.getByRole("button", { name: "Resume ambient motion" }).click();
  await expect(solar).toHaveAttribute("data-animated", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(solar).toHaveAttribute("data-animated", "false");
  await expect(solar).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1)).toBe(true);
});
