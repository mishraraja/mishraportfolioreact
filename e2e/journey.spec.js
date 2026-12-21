const { test, expect } = require("@playwright/test");

test("portfolio demos work by scroll, touch and keyboard", async ({page})=>{
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion:"no-preference" });
  await page.goto("/?skipIntro=1");
  const center = (selector, offset=0) => page.locator(selector).first().evaluate((el,offset)=>{
    const box=el.getBoundingClientRect();
    window.scrollTo({top:scrollY+box.top+box.height/2-innerHeight/2+offset,behavior:"instant"});
  },offset);
  const planet=page.locator('.cosmos-solar [data-technology="aws"]');
  await expect(planet).toBeAttached();
  const first=await planet.getAttribute("transform");
  await center(".orbit-passage");
  await expect.poll(async()=>{
    const coords = str=>str.match(/-?[0-9.]+/g).map(Number);
    const [x,y]=coords(first),[a,b]=coords(await planet.getAttribute("transform"));
    return Math.hypot(x-a,y-b);
  }).toBeGreaterThan(150);
  await center("#about");
  await expect(page.locator(".knight")).toBeVisible();
  await page.getByRole("button",{name:"Storage",exact:true}).click();
  await expect(page.locator(".role__detail")).toContainText("PostgreSQL");
  const centerMedia = (media,offset) => media.evaluate((node,y)=>{
    const rect=node.getBoundingClientRect();
    window.scrollTo({top:scrollY+rect.top+rect.height/2-innerHeight/2+y,behavior:"instant"});
  },offset);
  for (const selector of [".portal-window", ".file-page", ".minute-hand"]) {
    const art = page.locator(selector).first();
    const media = art.locator("xpath=ancestor::div[contains(@class, 'project-card__media')]");
    const transform = () => art.evaluate(node=>getComputedStyle(node).transform);
    await centerMedia(media, -210);
    await expect(media).toHaveAttribute("data-step","0");
    const start = await transform();
    await centerMedia(media, 210);
    await expect(media).toHaveAttribute("data-step","2");
    expect(await transform()).not.toBe(start);
    await centerMedia(media, -210);
    await expect(media).toHaveAttribute("data-step","0");
  }
  const checkbox=page.getByLabel("File meeting notes");
  await checkbox.check();
  await expect(page.locator(".office-demo")).toContainText("2 of 3 complete");
  const gate=page.locator(".gate-demo");
  const track = page.locator(".campus-track");
  await expect(track).toHaveAttribute("data-pinned","");
  const drive = fraction => track.evaluate((el,f)=>{
    const card=el.firstElementChild;
    const top=scrollY+el.getBoundingClientRect().top-parseFloat(getComputedStyle(card).top);
    window.scrollTo({top:top+f*(el.offsetHeight-card.offsetHeight),behavior:"instant"});
  },fraction);
  await drive(.05);
  await expect(gate).toHaveAttribute("data-phase","approach");
  const pinned = await gate.boundingBox();
  expect(pinned.y).toBeGreaterThan(60);
  expect(pinned.width).toBeGreaterThan(page.viewportSize().width - 20);
  expect(pinned.height).toBeGreaterThan(page.viewportSize().height - 100);
  const bus = gate.locator(".shuttle");
  const arrival = await bus.boundingBox();
  expect(arrival.x).toBeGreaterThanOrEqual(0);
  expect(pinned.y+pinned.height).toBeLessThan(page.viewportSize().height);
  await drive(.9);
  await expect(gate).toHaveAttribute("data-phase","entered");
  const entry = await bus.boundingBox();
  expect(entry.x).toBeGreaterThan(arrival.x);
  expect(entry.x + entry.width).toBeLessThanOrEqual(page.viewportSize().width);
  await expect(gate.locator(".campus-chapter")).toContainText("Entry recorded");
  expect(Math.abs((await gate.boundingBox()).y-pinned.y)).toBeLessThan(2);
  await drive(.5);
  await expect(gate).toHaveAttribute("data-phase","verified");
  const permit=gate.getByRole("button");
  await permit.press("Space");
  await expect(gate).toHaveAttribute("data-phase","denied");
  await permit.click();
  await expect(gate).toHaveAttribute("data-phase","verified");
  await page.getByRole("button",{name:"10:30",exact:true}).click();
  await page.getByRole("button",{name:"Try booking"}).click();
  await expect(page.locator(".appointment-demo")).toContainText("Reserved at 10:30");
  await page.getByRole("button",{name:"Process events"}).click();
  await expect(page.locator(".reading-skills")).toContainText("Apache Kafka");
  await expect(page.locator(".reading-skills")).not.toContainText("Angular");
  await page.getByRole("button",{name:"All tools",exact:true}).click();
  await expect(page.locator(".reading-skills")).toContainText("Angular");
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(track).not.toHaveAttribute("data-pinned","");
  await center(".gate-demo");
  await expect(gate).toHaveAttribute("data-phase","entered");
  await center(".gate-demo",-160);
  await expect(gate).toHaveAttribute("data-phase","entered");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test("contact remains visible after loading nearby panels", async ({ page }) => {
  await page.goto("/?skipIntro=1");
  await page.evaluate(() => { window.location.hash = "contact"; });
  await expect(page.locator("#github:not(.deferred-section)")).toBeAttached({ timeout: 15000 });
  await expect(page.locator("#contact h2").first()).toBeInViewport({ ratio: 0.9 });
});
