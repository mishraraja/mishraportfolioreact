const {test,expect}=require("@playwright/test");

test("planet rotation works by drag, keyboard and single taps while motion is paused",async({page})=>{
  await page.goto("/?skipIntro=1");
  const slider=page.getByRole("slider",{name:"Rotate planets"});
  const node=page.locator('.cosmos-solar [data-technology="java"]');
  await expect(node).toBeAttached();
  const initial=await node.getAttribute("transform");
  await expect(page.locator(".arrival__space .orbit-tools")).toHaveCount(0);
  await slider.scrollIntoViewIfNeeded();
  const box=await slider.boundingBox();
  // Tap open sky. A tap on a planet opens its details instead.
  const position={x:box.width*.93,y:box.height*.09};
  if (await page.evaluate(()=>navigator.maxTouchPoints>0)) await slider.tap({position});
  else await slider.click({position});
  await expect(slider).toHaveAttribute("aria-valuenow","15");
  await expect(node).not.toHaveAttribute("transform",initial);
  await slider.press("ArrowLeft");
  await expect(slider).toHaveAttribute("aria-valuenow","14");
  await page.mouse.move(box.x+box.width*.4,box.y+box.height*.5);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*.65,box.y+box.height*.5,{steps:5});
  await page.mouse.up();
  expect(Number(await slider.getAttribute("aria-valuenow"))).toBeGreaterThan(90);
  await slider.press("Home");
  await expect(slider).toHaveAttribute("aria-valuenow","0");
  await expect(node).toHaveAttribute("transform",initial);
});

test("header and simulator fit across breakpoints including landscape",async({page})=>{
  await page.goto("/java/simulator?skipIntro=1");
  await expect(page.locator(".simulator__controls")).toBeVisible();
  for(const [width,height] of [[320,640],[375,812],[680,375],[768,1024],[961,720],[1024,768],[1241,850],[1440,900]]){
    await page.setViewportSize({width,height});
    await page.waitForTimeout(180);
    const errors=await page.evaluate(()=>{
      const clipped=[];
      for(const node of document.querySelectorAll("header.nav a,header.nav button,.simulator__controls button,.simulator__views button")){
        const rect=node.getBoundingClientRect();
        if(rect.width && (rect.left<0||rect.right>innerWidth+1||rect.height<24)) clipped.push(node.outerHTML.slice(0,90));
      }
      if(document.documentElement.scrollWidth>innerWidth+1) clipped.push("overflow");
      return clipped;
    });
    expect(errors,String(width)).toEqual([]);
  }
});

test("keyboard scrolling reaches wide diagrams and Java tables",async({page},info)=>{
  test.skip(info.project.name!=="chromium-small-mobile","Exercise the narrow keyboard layout once.");
  for(const [route,selector] of [["/dsa/3sum",".av-scroll"],["/java/lab/isolation",".iso__matrix-wrap"],["/java/lab/thread-states",".tstate__diagram"],["/java/lab/equals-hashcode","pre.lab-code"]]){
    await page.goto(route+"?skipIntro=1");
    const target=page.locator(selector).first();
    await expect(target).toHaveAttribute("tabindex","0");
    await target.focus();
    await target.press("ArrowRight");
    await expect.poll(()=>target.evaluate(node=>node.scrollLeft)).toBeGreaterThan(0);
  }
});
