const {test,expect}=require("@playwright/test");
const lessons=require("../src/java/aws/lessons.json");
const AxeBuilder=require("@axe-core/playwright").default;

test("Java Arcade AWS lessons animate, branch and save review progress",async({page})=>{
  test.setTimeout(90000);
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/java");
  await page.locator(".aws-entry").click();
  for(const item of lessons){
    await page.locator('.aws-course .orbit-tabs a[href="'+item.href+'"]').click();
    await expect(page.locator(".aws-course h1")).toHaveText(item.title);
    await page.locator(".orbit-primary").click();
    await expect(page.locator(".orbit-map animateMotion")).toHaveCount(1);
    await page.locator(".orbit-switch").click();
    await expect(page.locator(".orbit-text h2")).toHaveText(item.alternate[0][2]);
    await page.locator(".orbit-ticks button").last().click();
    await expect(page.locator(".orbit-text h2")).toHaveText(item.alternate.at(-1)[2]);
    await page.locator(".orbit-switch").click();
    await expect(page.locator(".orbit-text h2")).toHaveText(item.normal[0][2]);
    await page.locator(".orbit-quiz button").nth(item.quiz[2]).click();
    await expect(page.locator(".orbit-quiz strong")).toContainText("Correct");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.reload();
  await expect(page.locator(".orbit-head")).toContainText("4 / 4 checks passed");
  await expect(page.locator(".aws-timing [role=status]")).toContainText("15 seconds before deletion");
  await page.getByLabel("Visibility timeout").press("End");
  await expect(page.locator(".aws-timing [role=status]")).toContainText("15 seconds before expiry");
  const audit=await new AxeBuilder({page}).include(".aws-course").withTags(["wcag2a","wcag2aa"]).analyze();
  expect(audit.violations.map(v=>[v.id,v.nodes[0].failureSummary])).toEqual([]);
});
