const { test, expect } = require("@playwright/test");

test("portfolio demos work by scroll, touch and keyboard", async ({page})=>{
  test.setTimeout(120000);
  page.setDefaultTimeout(10000);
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
  const study = page.locator(".study-layout");
  await study.evaluate(el=>{
    const parent=el.parentElement;
    const top=scrollY+parent.getBoundingClientRect().top-parseFloat(getComputedStyle(el).top);
    window.scrollTo({top:top+.9*(parent.offsetHeight-el.offsetHeight),behavior:"instant"});
  });
  await expect(study).toHaveAttribute("data-move","2");
  await expect(study.locator("figcaption")).toContainText("Checkmate");
  await page.getByRole("button",{name:"Storage",exact:true}).click();
  await expect(page.locator(".role__detail")).toContainText("PostgreSQL");
  for (const selector of [".portal-demo", ".office-demo", ".appointment-demo"]) {
    const stage = page.locator(selector);
    const move = fraction => stage.evaluate((el,f) => {
      const parent = el.parentElement;
      const start = scrollY + parent.getBoundingClientRect().top - parseFloat(getComputedStyle(el).top);
      window.scrollTo({top:start + (parent.offsetHeight-el.offsetHeight)*f,behavior:"instant"});
    },fraction);
    await move(.04);
    await expect(stage).toHaveAttribute("data-step","0");
    const chapter = stage.locator("h4");
    const initial = await chapter.innerText();
    const firstScreen = await stage.locator(".case-desk").innerText();
    const box = await stage.boundingBox();
    expect(box.width).toBeGreaterThan(page.viewportSize().width - 20);
    await move(.94);
    await expect(stage).toHaveAttribute("data-step","2");
    await expect(chapter).not.toHaveText(initial);
    expect(await stage.locator(".case-desk").innerText()).not.toBe(firstScreen);
    expect(Math.abs((await stage.boundingBox()).y - box.y)).toBeLessThan(2);
    await move(.04);
    await expect(stage).toHaveAttribute("data-step","0");
    if (selector===".office-demo") {
      await stage.getByRole("button",{name:"02 Assign"}).click();
      await expect(stage).toHaveAttribute("data-step","1");
      await stage.getByLabel("File meeting notes").check();
      await expect(stage).toContainText("2 of 3 complete");
    }
    if (selector===".appointment-demo") {
      await stage.getByRole("button",{name:"10:30",exact:true}).click();
      await stage.getByRole("button",{name:"Try booking"}).click();
      await expect(stage).toContainText("Reserved at 10:30");
    }
  }
  const gate=page.locator(".gate-demo");
  const track = page.locator(".campus-track").filter({has:gate});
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
  await gate.getByRole("button",{name:"Record exit"}).click();
  await expect(gate).toContainText("15:20 out");
  await drive(.5);
  await expect(gate).toHaveAttribute("data-phase","verified");
  const permit=gate.getByRole("button",{name:/Try without permit|Show permit/});
  await permit.press("Space");
  await expect(gate).toHaveAttribute("data-phase","denied");
  await permit.click();
  await expect(gate).toHaveAttribute("data-phase","verified");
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

test("all project skies follow the system theme without resetting the controls", async ({page})=>{
  await page.emulateMedia({colorScheme:"light",reducedMotion:"reduce"});
  await page.goto("/?skipIntro=1");
  await expect(page.locator(".project-stage")).toHaveCount(4);
  await expect(page.locator(".sun-disc:visible")).toHaveCount(4);
  await expect(page.locator(".sky-birds:visible")).toHaveCount(4);
  await page.getByRole("button",{name:"Open tasks for Asha"}).click();
  await page.getByLabel("File meeting notes").check();
  await page.emulateMedia({colorScheme:"dark",reducedMotion:"reduce"});
  await expect(page.locator(".night-stars:visible")).toHaveCount(4);
  await expect(page.locator(".moon-disc:visible")).toHaveCount(4);
  await expect(page.locator(".sun-disc:visible")).toHaveCount(0);
  await expect(page.getByLabel("File meeting notes")).toBeChecked();
  await expect(page.locator(".shuttle")).toHaveCount(1);
  await expect(page.locator(".visit-portal")).toHaveAttribute("href","https://universities.jharkhand.gov.in/home");
});

test("homepage decisions affect the displayed records",async ({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/?skipIntro=1");
  page.setDefaultTimeout(12000);
  const click = name=>page.getByRole("button",{name,exact:true}).click();
  await click("Rc2");
  await expect(page.locator(".study-frame")).toContainText("White to move");
  await click("Qxh7#");
  await expect(page.locator(".study-frame")).toContainText("Checkmate");
  await click("Try without permission");
  await click("Storage");
  await expect(page.locator(".role__trace")).toContainText("0 records written");
  await click("Check this draft");
  await click("Submit application");
  await expect(page.locator(".portal-demo")).toContainText("nothing saved");
  await page.getByLabel("Include student ID S-104").check();
  await click("Submit application");
  await expect(page.locator(".portal-demo")).toContainText("APP-024");
  await page.getByLabel("Task owner").selectOption("Ravi");
  await click("Open tasks for Ravi");
  await page.getByLabel("File meeting notes").check();
  await click("03 Review");
  await expect(page.locator(".office-demo")).toContainText("Ravi has 1 open");
  await page.getByLabel("Assign follow-up tasks").click();
  await expect(page.locator(".office-demo")).toContainText("Meeting closed");
  await click("10:30");
  await click("Try booking");
  await click("03 History");
  await click("View previous report");
  await expect(page.locator(".appointment-demo")).toContainText("R-012");
  await expect(page.locator(".appointment-demo")).toContainText("Result pending");
});
