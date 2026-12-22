const { test, expect } = require("@playwright/test");

test("scroll alone advances and reverses the whole homepage",async ({page})=>{
  test.setTimeout(105000);
  await page.emulateMedia({reducedMotion:"no-preference",colorScheme:"light"});
  await page.goto("/?skipIntro=1");
  await expect(page.locator(".project-stage")).toHaveCount(4);
  await expect(page.locator(".study-board")).toBeVisible();
  await expect(page.locator("#projects :is(button,select,input),.contact-topics,.role__tabs,.tool-switch")).toHaveCount(0);

  async function travel(selector,fraction) {
    const stage=page.locator(selector);
    await stage.evaluate((el,n)=>{
      const parent=el.parentElement;
      const start=scrollY+parent.getBoundingClientRect().top-parseFloat(getComputedStyle(el).top);
      window.scrollTo({top:start+n*(parent.offsetHeight-el.offsetHeight),behavior:"instant"});
    },fraction);
    return stage;
  }
  for (const selector of [".arrival__stage",".about-intro"]) {
    const start=await (await travel(selector,.15)).boundingBox();
    const finish=await (await travel(selector,.85)).boundingBox();
    expect(Math.abs(start.y-finish.y)).toBeLessThan(2);
  }
  async function sequence(selector,checks) {
    let top;
    for(const [fraction,text] of [...checks,checks[0]]) {
      const scene=await travel(selector,fraction);
      await expect.poll(()=>scene.innerText()).toContain(text);
      const box = await scene.boundingBox();
      top ??= box.y;
      expect(Math.abs(top-box.y)).toBeLessThan(3);
      expect(box.y).toBeGreaterThanOrEqual(55);
      expect(box.y+box.height).toBeLessThanOrEqual(page.viewportSize().height+4);
    }
  }
  await sequence(".orbit-passage",[[.06,"record Application"],[.58,"ApplicationSubmitted"],[.94,"Submit form"]]);
  await sequence(".about-intro",[[.1,"Lab appointments"],[.5,"Desktop applications"],[.9,"University admissions"]]);
  await sequence(".study-layout",[[.12,"What is Black missing?"],[.51,"Black moves the rook."],[.92,"Why is this checkmate?"]]);
  await sequence(".role",[[.12,"POST /applications"],[.34,"403 Forbidden"],[.65,"Access granted"],[.93,"1 application saved"]]);
  await sequence(".portal-demo",[[.1,"No application saved"],[.5,"Validation failed"],[.9,"APP-024"]]);
  await sequence(".office-demo",[[.1,"3 tasks pending"],[.5,"1 open"],[.9,"3 of 3 complete"]]);
  await sequence(".gate-demo",[[.09,"Checking permit"],[.42,"Token T-42 issued"],[.7,"On campus"],[.98,"15:20 out"]]);
  await sequence(".appointment-demo",[[.09,"Waiting for confirmation"],[.5,"Result pending"],[.9,"Previous report"]]);
  await sequence("#arcade .scroll-scene",[[.1,"Trace a transaction"],[.5,"Inspect the data structure"],[.9,"Apply the idea"]]);
  await sequence("#skills .scroll-scene",[[.1,"An Angular form"],[.5,"Spring Security checks"],[.9,"Kafka event"]]);
  await page.locator("#api").evaluate(el=>el.scrollIntoView({behavior:"instant",block:"start"}));
  await expect(page.locator(".trace-console")).toBeVisible();
  await sequence("#api .scroll-scene",[[.1,"GET /api/v1/profile"],[.5,"GET /api/v1/skills"],[.9,"GET /api/v1/projects"]]);
  await page.locator("#github").evaluate(el=>el.scrollIntoView({behavior:"instant",block:"start"}));
  await expect(page.locator(".proof-scene")).toBeVisible();
  await travel(".contact__inner",.6);
  await expect(page.locator("#contact h2")).toBeInViewport();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test("contact remains visible after loading nearby panels", async ({ page }) => {
  await page.goto("/?skipIntro=1");
  await page.evaluate(() => { window.location.hash = "contact"; });
  await expect(page.locator("#github:not(.deferred-section)")).toBeAttached({ timeout: 15000 });
  await expect(page.locator("#contact h2").first()).toBeInViewport({ ratio: 0.9 });
});

test("project skies switch and reduced motion leaves every outcome readable",async ({page})=>{
  await page.emulateMedia({colorScheme:"light",reducedMotion:"reduce"});
  await page.goto("/?skipIntro=1");
  await expect(page.locator(".sun-disc:visible")).toHaveCount(4);
  await expect(page.locator(".sky-birds:visible")).toHaveCount(4);
  await page.emulateMedia({colorScheme:"dark",reducedMotion:"reduce"});
  await expect(page.locator(".moon-disc:visible")).toHaveCount(4);
  await expect(page.locator(".night-stars:visible")).toHaveCount(4);
  await expect(page.locator(".campus-track[data-pinned]")).toHaveCount(0);
  await expect(page.locator(".workflow .story-transcript:visible")).toHaveCount(3);
  await expect(page.locator(".portal-demo")).toContainText("APP-024");
  await expect(page.locator(".study-frame")).toContainText("Checkmate");
  await expect(page.locator(".visit-portal")).toHaveAttribute("href","https://universities.jharkhand.gov.in/home");
});

test("short laptop keeps learning and skills in view as their examples change", async ({page},info)=>{
  test.skip(info.project.name!=="chromium-desktop");
  await page.setViewportSize({width:1024,height:620});
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/?skipIntro=1");
  await expect(page.locator(".study-board")).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
  for (const id of ["arcade","skills"]) {
    const scene=page.locator("#"+id+" .scroll-scene");
    let heading;
    for (const step of [0,1,2,0]) {
      await scene.evaluate((el,i)=>{
        const track=el.parentElement;
        const start=scrollY+track.getBoundingClientRect().top-parseFloat(getComputedStyle(el).top);
        scrollTo({top:start+(i+.5)/3*(track.offsetHeight-el.offsetHeight),behavior:"instant"});
      },step);
      await expect(scene).toHaveAttribute("data-step",String(step));
      const box=await scene.boundingBox();
      expect(box.y+box.height).toBeLessThanOrEqual(620);
      const y=(await scene.locator("h2").boundingBox()).y;
      heading ??= y;
      expect(Math.abs(y-heading)).toBeLessThan(2);
    }
  }
});

test("birds travel over the landscape and project cameras reverse with scroll",async ({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference",colorScheme:"light"});
  await page.goto("/?skipIntro=1");
  await expect(page.locator(".study-board")).toBeVisible();
  const stage=page.locator(".appointment-demo");
  const travel=async fraction=>{
    await stage.evaluate((el,p)=>{
      const track=el.parentElement;
      const top=scrollY+track.getBoundingClientRect().top-parseFloat(getComputedStyle(el).top);
      scrollTo({top:top+(track.offsetHeight-el.offsetHeight)*p,behavior:"instant"});
    },fraction);
    await expect.poll(()=>stage.evaluate(el=>Number(el.style.getPropertyValue("--progress")))).toBeCloseTo(fraction,2);
  };
  await travel(.16);
  const flock=stage.locator(".sky-birds");
  const x=(await flock.boundingBox()).x;
  await expect.poll(async()=>Math.abs((await flock.boundingBox()).x-x)).toBeGreaterThan(6);
  const view=()=>stage.locator(":scope > svg").evaluate(el=>el.viewBox.baseVal.x);
  const left=await view();
  await travel(.82);
  expect(await view()).toBeGreaterThan(left+150);
  await travel(.16);
  expect(Math.abs(await view()-left)).toBeLessThan(2);
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(flock).toHaveCSS("animation-name","none");
  await expect(stage.locator(".story-transcript")).toBeVisible();
});

test("zoomed desktop keeps artwork and a single chapter in view",async ({page},info)=>{
  test.skip(info.project.name!=="chromium-desktop");
  await page.setViewportSize({width:1268,height:550});
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/?skipIntro=1");
  await expect(page.locator(".walk-career svg")).toBeVisible();
  await expect(page.locator(".project-stage")).toHaveCount(4);
  for (const selector of [".orbit-passage",".about-intro",".role",".portal-demo",".office-demo",".gate-demo",".appointment-demo"]) {
    const stage=page.locator(selector);
    await stage.evaluate(el=>el.parentElement.scrollIntoView({behavior:"instant"}));
    await expect(stage).toHaveCSS("position","sticky");
    await expect(stage.locator(".story-transcript:visible")).toHaveCount(0);
    if(selector.endsWith("-demo")) {
      const art=await stage.locator(":scope>svg").boundingBox();
      expect(art.height).toBeGreaterThan(190);
    }
  }
});
