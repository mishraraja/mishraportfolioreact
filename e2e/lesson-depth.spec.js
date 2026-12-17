const {test,expect}=require("@playwright/test");
const AxeBuilder=require("@axe-core/playwright").default;
async function check(page,selector){
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const results=await new AxeBuilder({page}).include(selector).withTags(["wcag2a","wcag2aa"]).analyze();
  expect(results.violations.map(v=>[v.id,v.nodes[0].failureSummary])).toEqual([]);
}
test("predict, explain and replay in both arcades",async({page})=>{
  for(const path of ["/java/concurrency","/dsa/two-sum"]){
    await page.goto(path);
    const lab=page.locator(".reason-lab");
    await lab.locator(".reason-choices button").first().click();
    await expect(lab.locator(".reason-feedback")).toBeVisible();
    await check(page,".reason-lab");
    if(path==="/java/concurrency"){
      await lab.getByText(/Use an atomic counter/).click();
      await lab.getByText(/Next step/).click();
      await lab.getByText(/Next step/).click();
      await expect(lab.locator(".reason-feedback")).toContainText("Final count 2");
      await lab.getByText("Original case").click();
    }
    await lab.getByText(/Replay/).click();
    await expect(lab.locator(".reason-feedback")).toHaveCount(0);
    await lab.getByText(/Next step/).click();
    await lab.getByText(/Next step/).click();
    await expect(lab.locator(".reason-choices button")).toHaveCount(3);
  }
  const slider=page.getByLabel("Scrub through the steps");
  await slider.press("Home");
  for(let i=0;i<3;i++) await slider.press("ArrowRight");
  await expect(page.locator(".variable-history").first()).toBeVisible();
});
test("resize a cache block and reconstruct the solution",async({page})=>{
  await page.goto("/gate/learn/cache");
  await page.locator(".number-lab select").selectOption("3");
  await expect(page.locator(".number-lab")).toContainText("64 sets");
  await check(page,".number-lab");
  const worked=page.locator("#textbook-worked");
  await worked.getByText("Solve step by step").click();
  await expect(worked.locator("li:visible")).toHaveCount(0);
  await worked.getByText(/Reveal step/).click();
  await expect(worked.locator("li:visible")).toHaveCount(1);
  await worked.getByText("Show full solution").click();
  await expect(worked.locator("li:visible")).toHaveCount(3);
});
