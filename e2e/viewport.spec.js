const {test,expect}=require("@playwright/test");

test("short screens keep the technology scene and learning shortcuts reachable",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/?skipIntro=1");
  await expect(page.locator(".arrival__headline")).toBeVisible();
  for(const [width,height] of [[1270,552],[1024,640],[390,844],[320,700]]){
    await page.setViewportSize({width,height});
    const sky=page.locator(".cosmos-solar");
    await expect.poll(async()=>{const r=await sky.boundingBox();return r.y+r.height;}).toBeLessThanOrEqual(height+1);
    await page.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:"instant"}));
    const trigger=page.locator(".streak__trigger");
    await expect(trigger).toBeInViewport();
    await trigger.click();
    const box=await page.locator(".streak__panel").boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x+box.width).toBeLessThanOrEqual(width+1);
    expect(box.y+box.height).toBeLessThanOrEqual(height+1);
    if(width===1270) await page.keyboard.press("Escape");
    else {
      const close=page.getByRole("button",{name:"Close learning reminders"});
      await expect(close).toHaveClass(/window-control--close/);
      await close.click();
    }
    await expect(trigger).toHaveAttribute("aria-expanded","false");
    await expect(trigger).toBeFocused();
    await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
  }
});

test("long code lines and topic names keep controls inside a narrow screen", async ({page})=>{
  await page.setViewportSize({width:320,height:680});
  for(const [route, selector] of [
    ["/dsa/clone-graph", ".pp__code button, .quiz__opt, .pp__meta .achip"],
    ["/java/lab/bean-lifecycle", ".bean__card .lab-btn"],
    ["/java/lab/isolation", ".labpage__related .achip"],
  ]) {
    await page.goto(route+"?skipIntro=1");
    const controls=page.locator(selector);
    await expect(controls.first()).toBeVisible();
    if(route.startsWith("/dsa")) {
      await expect(page.locator(".quiz__opt").first()).toBeVisible();
      await expect(page.locator(".pp__code button").first()).toBeVisible();
    }
    await page.evaluate(()=>document.fonts.ready);
    expect(await controls.evaluateAll(nodes=>nodes.filter(el=>{
      const r=el.getBoundingClientRect();
      return r.left < -1 || r.right > innerWidth+1;
    }).map(el=>el.textContent)),route).toEqual([]);
  }
});
