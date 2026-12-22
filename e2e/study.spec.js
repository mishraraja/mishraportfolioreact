const {test,expect}=require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

test("study plan, multilingual lessons, skill checks and analytics work together",async ({page}) => {
  test.setTimeout(100000);
  await page.goto("/learning?skipIntro=1");
  const main=page.locator("main");
  const plan=main.getByRole("region",{name:"Today’s study plan"});
  await plan.getByRole("button",{name:"AWS",exact:true}).click();
  await plan.getByRole("button",{name:"15 min"}).click();
  await page.reload();
  await expect(plan.getByRole("button",{name:"AWS",exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(plan).toContainText("10 minutes planned");
  await main.getByRole("link",{name:"Lesson tutor",exact:true}).click();
  await main.getByRole("button",{name:"AWS queues",exact:true}).click();
  await main.getByRole("button",{name:"हिन्दी"}).click();
  await expect(main.locator("audio")).toHaveAttribute("src","/narration/tutor/aws-hi.mp3");
  await main.getByRole("button",{name:"Hinglish"}).click();
  await expect(main.locator("audio")).toHaveAttribute("src","/narration/tutor/aws-mix.mp3");
  await main.getByLabel("Your question").fill("Two Sum");
  await main.getByRole("button",{name:"Find lesson notes"}).click();
  await expect(main.locator("summary").first()).toHaveText("Two Sum");
  await main.getByRole("link",{name:"Check your understanding"}).click();
  for(const option of ["The queue is deleted","Use a durable idempotency key","Rising age of the oldest message"]){
    await main.getByRole("button",{name:option}).click();
    await main.getByRole("button",{name:/Next question|See score/}).click();
  }
  await expect(main).toContainText("2 / 3");
  await main.getByRole("link",{name:"View analytics"}).click();
  await expect(main).toContainText("67%");
  await expect(main).toContainText("SKILL CHECK · AWS");
  await main.getByRole("link",{name:"My plan",exact:true}).click();
  await expect(plan).toContainText("Review after an incorrect answer");
  await expect(plan).toContainText("15 minutes planned");
});

test("interview scores survive refresh without saving drafts",async({page})=>{
  await page.goto("/learning/interview?skipIntro=1");
  const main=page.locator("main");
  await main.getByRole("button",{name:"Start interview"}).click();
  await main.getByLabel("Your answer").fill("draft-private-742");
  await main.getByRole("button",{name:"Next prompt"}).click();
  await main.getByRole("button",{name:"Next prompt"}).click();
  await main.getByRole("button",{name:"Finish and review"}).click();
  await main.getByRole("checkbox").nth(0).check();
  await main.getByRole("checkbox").nth(1).check();
  await main.getByRole("button",{name:"Save self-score"}).click();
  await expect(main).toContainText("1 / 3 · Self-score saved");
  await main.getByRole("link",{name:"View analytics"}).click();
  await page.reload();
  await expect(main).toContainText("INTERVIEW · JAVA · 1 / 3");
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain("draft-private-742");
});

test("study workspace stays readable across tools",async({page})=>{
  test.setTimeout(120000);
  for(const name of ["code","tutor","interview","analytics","assessment"]){
    await page.goto("/learning/"+name+"?skipIntro=1");
    await expect(page.locator(".study-card").first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    const report=await new AxeBuilder({page}).include("main").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
    expect(report.violations.map(v=>[v.id,v.nodes[0].failureSummary]),name).toEqual([]);
  }
});
