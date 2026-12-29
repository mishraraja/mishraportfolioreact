const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

test("returning from an arcade reconnects section tracking and keeps a moving watermark", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/gate?skipIntro=1");
  await page.locator(".nav__brand").click();
  const sky = page.locator(".cosmos-solar");
  await expect(page.locator("#home")).toBeVisible();
  await page.locator("#projects").evaluate(node => node.scrollIntoView({ behavior: "instant" }));
  await expect(page.locator('.nav__links [href="/#projects"]')).toHaveClass(/nav__link--active/);
  await expect(page.locator(".cosmos-orbits")).toHaveAttribute("data-past","true");
  await expect(sky).toHaveAttribute("data-animated","true");
  await expect(sky.locator("[data-technology]")).toHaveCount(6);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(sky).toHaveAttribute("data-animated", "true");
});

test("selecting a planet opens its details and leaves the system visible", async ({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/?skipIntro=1");
  await expect(page.locator(".walk-career svg")).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
  const choose = async (id,name)=>{
    const circle=page.locator('[data-technology="'+id+'"] .cosmos-solar__selection');
    // Wait for the jump into the technology section to finish moving the camera.
    let box=await circle.boundingBox();
    await expect.poll(async()=>{
      const previous=box;
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      box=await circle.boundingBox();
      return Math.hypot(box.x-previous.x,box.y-previous.y);
    }).toBeLessThan(4);
    const x=box.x+box.width/2, y=box.y+box.height/2;
    if (await page.evaluate(()=>navigator.maxTouchPoints>0)) await page.touchscreen.tap(x,y);
    else await page.mouse.click(x,y);
    await expect(page.locator('.arrival__technology-info:visible h2')).toContainText(name);
    await expect(page.locator('.orbit-steps button[aria-pressed=true]')).toHaveText(name);
  };
  await choose("kafka","Kafka");
  await expect(page.locator(".arrival__stack")).toBeInViewport();
  await expect(page.locator(".cosmos-solar")).toHaveCSS("opacity","0.95");
  await expect(page.locator(".cosmos-solar__label").first()).toHaveCSS("opacity","1");
  await choose("postgres","PostgreSQL");
  await page.getByRole("button",{name:"Spring Boot",exact:true}).press("Enter");
  await expect(page.locator('.arrival__technology-info:visible h2')).toContainText("Spring Boot");
});

test("the mobile introduction clears the planets without an empty scroll gap", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The desktop introduction uses two columns.");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?skipIntro=1");
  await expect(page.locator(".arrival__stack")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  const initial = page.viewportSize();
  for (const size of [initial, { width: 320, height: 568 }, { width: 430, height: 932 }]) {
    await page.setViewportSize(size);
    const intro = page.locator(".arrival__copy");
    const sky = page.locator(".cosmos-solar");
    const details = page.locator(".arrival__stack");
    const start = await intro.boundingBox();
    const half = Math.round(start.height / 2);
    for (const y of [0, half, size.height, half, 0]) {
      await page.evaluate(top => window.scrollTo({ top, behavior: "instant" }), y);
      await expect.poll(async () => {
        const [copy, planets, stack] = await Promise.all([intro.boundingBox(), sky.boundingBox(), details.boundingBox()]);
        return Math.max(
          Math.abs(copy.y - (start.y - y)),
          Math.abs(planets.y - Math.max(72, copy.y + copy.height)),
          Math.abs(stack.y - (planets.y + planets.height))
        );
      }, { message: "Keep the introduction, planets and details aligned at " + size.width + "px, scroll " + y }).toBeLessThan(2);
      if (y === size.height) await expect(details).toBeInViewport({ ratio: 0.99 });
    }
  }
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
    const startTop = last.top + window.scrollY;
    const observer = new MutationObserver(records => { rootWrites += records.length; });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    const positions = [...Array.from({length:71},(_,i) => i*20), ...Array.from({length:70},(_,i) => 1380-i*20)];
    for (const y of positions) {
      window.scrollTo({top:y,behavior:'instant'});
      // Mobile WebKit may still be at the previous offset after a frame.
      // Sample every requested 20px increment, including on the return trip.
      for (let frame=0; frame<12; frame++) {
        await new Promise(requestAnimationFrame);
        if (Math.abs(window.scrollY-y)<1) break;
      }
      const box = solar.getBoundingClientRect();
      if (Math.abs(window.scrollY-y)>=1 || Math.abs(box.top-Math.max(72,startTop-y))>1) {
        throw new Error("Solar anchor out of place " + JSON.stringify({y,actual:window.scrollY,top:box.top,startTop}));
      }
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
  await expect(page.locator(".orbit-passage")).toHaveCSS("position", "sticky");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".orbit-passage").evaluate(el=>{
    const track=el.parentElement;
    const start=scrollY+track.getBoundingClientRect().top-parseFloat(getComputedStyle(el).top);
    window.scrollTo({top:start+(track.offsetHeight-el.offsetHeight)*.58,behavior:"instant"});
  });
  await expect(page.locator(".orbit-passage")).toHaveAttribute("data-step", "3");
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
