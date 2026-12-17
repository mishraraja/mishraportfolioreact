const {test,expect}=require("@playwright/test");
const AxeBuilder=require("@axe-core/playwright").default;
async function startExam(page,name="Mock 01") {
  await page.getByRole("checkbox",{name:/I have read the instructions/}).check();
  await page.getByRole("button",{name:new RegExp(`Start ${name}`)}).click();
}
async function palette(page) {
  await expect(page.locator(".gate-exam-stage")).toBeVisible();
  const toggle=page.getByRole("button",{name:/^Questions [−+]/});
  if(await toggle.isVisible() && await toggle.getAttribute("aria-expanded")==="false")await toggle.click();
}
async function question(page,n) {
  await palette(page);
  await page.getByLabel("Show questions").selectOption("all");
  await page.getByRole("button",{name:new RegExp(`^Question ${n},`)}).click();
}

test("a landscape exam keeps questions readable and pauses covered motion", async ({page}) => {
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.setViewportSize({width:568, height:320});
  await page.goto("/gate/test/mock-1?skipIntro=1");
  await startExam(page);
  await expect(page.locator(".cosmos-solar")).toHaveAttribute("data-animated","false");
  await expect(page.locator(".cosmos-comets")).toHaveAttribute("data-animated","false");
  const content = page.locator(".gate-question-content");
  expect(await content.evaluate(el => el.clientHeight)).toBeGreaterThan(200);
  const timer = page.getByRole("timer");
  const before = await timer.textContent();
  await expect(timer).not.toHaveText(before);
  await page.getByRole("button",{name:"Save & Next", exact:true}).click();
  await expect(page.locator(".gate-cbt-question")).toHaveAttribute("aria-label","Question 2");
  await expect(content.locator("h2")).toBeInViewport();
});

for(const [route,heading] of [["/gate","One syllabus."],["/gate/learn","The GATE CS study book"],["/gate/papers","Learn from the real papers."],["/gate/mocks","Turn preparation into practice."],["/gate/progress","Build on what you know."]]){
  test(`${route}: readable, accessible and within the viewport`,async({page},info)=>{
    const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.goto(route+"?skipIntro=1");
    await expect(page.locator(".gate h1")).toContainText(heading);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    const report=await new AxeBuilder({page}).include(".gate").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
    expect(report.violations).toEqual([]);expect(errors).toEqual([]);
    if(route==="/gate")await page.screenshot({path:info.outputPath("gate-overview.png"),fullPage:true});
  });
}

test("read a lesson, save understanding, reload, and find it through search",async({page})=>{
  await page.goto("/gate/learn?skipIntro=1");
  await page.getByRole("searchbox",{name:"Find a topic"}).fill("cache mapping");
  await expect(page.locator("main").getByRole("status")).toContainText("1 lessons found");
  await page.getByRole("link",{name:/Memory hierarchy, cache mapping/}).click();
  await page.getByRole("button",{name:"Check your reasoning"}).click();
  await expect(page.locator(".gate-check")).toContainText("7 ns");
  await page.getByRole("checkbox",{name:/I can explain/}).check();
  await page.reload();
  await expect(page.getByRole("checkbox",{name:/I can explain/})).toBeChecked();
  await expect(page.getByRole("heading",{name:"Tracing hits and timing correctly"})).toBeVisible();
  await page.getByText("1. L1=1 ns,miss rate .1,L2 penalty=10 ns,conditional miss rate .2,memory penalty=100 ns. AMAT?").click();
  await expect(page.locator(".gate-exercise[open]")).toContainText("4 ns");
  await page.getByRole("link",{name:/Practise this subject/}).click();
  await expect(page.getByLabel("Subject")).toHaveValue("architecture");
});

test("untimed numerical practice checks an answer and schedules revision",async({page})=>{
  await page.goto("/gate/practice?subject=networks&skipIntro=1");
  await page.getByRole("textbox",{name:/Numerical answer/}).fill("256");
  await page.getByRole("button",{name:"Check answer"}).click();
  await expect(page.locator(".gate-feedback")).toContainText("Correct.");
  await expect(page.locator(".gate-explanation")).toContainText("256 addresses");
  await page.reload();
  expect(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem("rm.reviews.v1"))||{}).some(k=>k.startsWith("gate:")))).toBe(true);
});

test("timed mock supports each response type, review flags, reload and scored submission",async({page},info)=>{
  await page.goto("/gate/test/mock-1?skipIntro=1");
  await startExam(page);
  await page.locator('.gate-options input[value="A"]').check();
  await page.getByRole("button",{name:"Mark for Review & Next"}).click();
  await page.getByRole("button",{name:/Computer Science & IT/}).click();
  await page.getByRole("button",{name:"Enter 2",exact:true}).click();
  await page.getByRole("button",{name:"Save & Next"}).click();
  await question(page,39);
  await page.locator('.gate-options input[value="A"]').check();
  await page.locator('.gate-options input[value="C"]').check();
  await page.getByRole("button",{name:"Save & Next"}).click();
  page.once("dialog",dialog=>dialog.accept());
  await page.reload();
  await question(page,39);
  await expect(page.locator('.gate-options input[value="A"]')).toBeChecked();
  await expect(page.locator('.gate-options input[value="C"]')).toBeChecked();
  await palette(page);
  await expect(page.getByRole("button",{name:"Question 1, answered & marked for review"})).toBeVisible();
  if(await page.getByRole("button",{name:"Close question navigator"}).isVisible())await page.getByRole("button",{name:"Close question navigator"}).click();
  await page.screenshot({path:info.outputPath("gate-exam.png")});
  const report=await new AxeBuilder({page}).include(".gate-exam").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();expect(report.violations).toEqual([]);
  await page.getByRole("button",{name:"Review & submit"}).click();
  await page.getByRole("button",{name:"Submit test now"}).click();
  await expect(page.locator(".gate h1")).toHaveText("Your test, explained.");
  await expect(page.locator(".gate-metrics").first()).toContainText("4.00");
  await page.getByLabel("Question review").selectOption("correct");
  await expect(page.locator(".gate-review-list details")).toHaveCount(3);
  await page.locator(".gate-review-list summary").first().click();
  await expect(page.locator(".gate-explanation").first()).toContainText("Accepted answer");
  await expect.poll(()=>page.evaluate(()=>document.body.style.overflow)).not.toBe("hidden");
});

test("an expired saved test is submitted automatically on reload",async({page})=>{
  await page.goto("/gate/test/mock-2?skipIntro=1");
  await startExam(page,"Mock 02");
  await page.evaluate(()=>{const p=JSON.parse(localStorage.getItem("rm.gate.v1"));p.exams["mock-2"].startedAt=Date.now()-11000000;p.exams["mock-2"].deadline=Date.now()-1;localStorage.setItem("rm.gate.v1",JSON.stringify(p));});
  // Use a valid duration so schema validation does not discard the fixture.
  await page.evaluate(()=>{const p=JSON.parse(localStorage.getItem("rm.gate.v1"));p.exams["mock-2"].startedAt=p.exams["mock-2"].deadline-10800000;localStorage.setItem("rm.gate.v1",JSON.stringify(p));});
  page.once("dialog",dialog=>dialog.accept());
  await page.reload();
  await expect(page.locator(".gate h1")).toHaveText("Your test, explained.");
  await expect(page.locator(".gate-metrics")).toContainText("0.00");
});

test("exam tools, unsaved drafts, leave/resume and display modes work without changing the portfolio palette",async({page},info)=>{
  await page.goto("/gate/test/mock-1?skipIntro=1");
  const theme=await page.locator("html").getAttribute("data-theme");
  await startExam(page);
  await page.locator('.gate-options input[value="A"]').check();
  await question(page,2);
  await expect(page.locator(".gate-cbt-feedback")).toContainText("discarded");
  await question(page,1);
  await expect(page.locator('.gate-options input[value="A"]')).not.toBeChecked();
  await page.getByRole("button",{name:"Calculator",exact:true}).click();
  const calc=page.getByRole("dialog",{name:"Scientific calculator",exact:true});
  await calc.getByLabel("Expression",{exact:true}).fill("sin(30)+2^3");
  await calc.getByRole("button",{name:"Calculate",exact:true}).click();
  await expect(calc.getByLabel("Calculator result")).toHaveText("8.5");
  await page.screenshot({path:info.outputPath("gate-calculator.png")});
  const calcAxe=await new AxeBuilder({page}).include(".gate-exam-tool").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();expect(calcAxe.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(calc).not.toBeVisible();
  await expect(page.getByRole("button",{name:"Calculator",exact:true})).toBeFocused();
  await page.getByRole("button",{name:"Calculator",exact:true}).click();
  await expect(page.getByLabel("Calculator result")).toHaveText("8.5");
  await page.getByRole("button",{name:"Close exam tool"}).click();
  await page.getByLabel("Exam display").selectOption("dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme",theme);
  const darkAxe=await new AxeBuilder({page}).include(".gate-exam").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();expect(darkAxe.violations).toEqual([]);
  await page.screenshot({path:info.outputPath("gate-exam-dark.png")});
  expect(await page.locator(".gate-exam").evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await page.getByRole("button",{name:"Question paper",exact:true}).click();
  await page.getByRole("button",{name:/Q65 ·/}).click();
  await expect(page.locator(".gate-cbt-question")).toContainText("Question 65 / 65");
  await page.getByRole("button",{name:"Enter 4",exact:true}).click();
  await page.getByRole("button",{name:"Review & submit",exact:true}).click();
  await expect(page.getByRole("alert")).toContainText("unsaved changes");
  await page.getByRole("button",{name:"Save current response",exact:true}).click();
  await page.getByRole("button",{name:"Keep working",exact:true}).click();
  await page.getByRole("button",{name:"Leave exam",exact:true}).click();
  await page.getByRole("link",{name:"Leave and keep timer running"}).click();
  await expect(page).toHaveURL(/\/gate\/mocks$/);
  await expect.poll(()=>page.evaluate(()=>document.body.style.overflow)).not.toBe("hidden");
  await page.locator('.gate-paper-card').first().getByRole("link",{name:/Resume test/}).click();
  await expect(page.locator(".gate-cbt-question")).toContainText("Question 65 / 65");
  await expect(page.getByRole("textbox",{name:/Numerical answer/})).toHaveValue("4");
  await page.getByRole("button",{name:"Clear Response",exact:true}).click();
  await page.getByRole("button",{name:"Review & submit",exact:true}).click();
  await page.screenshot({path:info.outputPath("gate-submit-summary.png")});
  await page.getByRole("button",{name:"Submit test now",exact:true}).click();
  await expect(page.locator(".gate h1")).toHaveText("Your test, explained.");
});

test("official sources, alternate accepted answers and solution links are preserved",async({page})=>{
  await page.goto("/gate/papers/2023-cs?skipIntro=1");
  await page.getByLabel("Question number").selectOption("30");
  await page.getByText("Show the official answer for Q30").click();
  await expect(page.locator("details[open]")).toContainText("Accepted answer: 2 or 4");
  await expect(page.locator("details[open]")).toContainText("trace");
  await expect(page.getByRole("link",{name:/Open master question paper/})).toHaveAttribute("href","https://gate2026.iitg.ac.in/doc/download/2023/cs_2023.pdf");
  await page.locator("#q15 summary").click();
  expect(await page.locator("#q15").getByRole("link",{name:/Review:/}).getAttribute("href")).toBe("/gate/learn/recurrences");
});

test("an explicitly chosen light palette remains readable in the GATE study area",async({page},info)=>{
  await page.addInitScript(()=>localStorage.setItem("rm.portfolio.state.v1",JSON.stringify({theme:"observatory",themeChosen:true,themePreferenceVersion:2,motionPaused:true})));
  await page.goto("/gate/learn/cache?skipIntro=1");
  await expect(page.locator("html")).toHaveAttribute("data-theme","observatory");
  await expect(page.locator(".gate h1")).toHaveText("Memory hierarchy, cache mapping and performance");
  const report=await new AxeBuilder({page}).include(".gate").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();expect(report.violations).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.screenshot({path:info.outputPath("gate-light-lesson.png"),fullPage:true});
});

test("a lesson links directly to its worked official question",async({page})=>{
  await page.goto("/gate/learn/logic?skipIntro=1");
  await page.getByRole("link",{name:/GATE 2026 CS-2 · Q11/}).click();
  await expect(page).toHaveURL(/\/gate\/papers\/2026-cs2#q11$/);
  await expect(page.locator("#q11 details")).toHaveAttribute("open","");
  await expect(page.locator("#q11 .gate-explanation")).toContainText("special person");
  await expect(page.locator("#q11")).toBeInViewport();
});

test("exam display controls preserve the current answer",async({page})=>{
  await page.goto("/gate/test/mock-1");
  await startExam(page);
  const option=page.locator(".gate-options input").first();
  await option.check();
  await page.getByRole("button",{name:"Larger question text"}).click();
  await expect(page.locator(".gate-exam")).toHaveAttribute("data-large","true");
  const hide=page.getByRole("button",{name:"Hide palette"});
  if(await hide.isVisible()){
    await hide.click();
    await expect(page.locator(".gate-palette")).toBeHidden();
    await page.getByRole("button",{name:"Show palette"}).click();
    await expect(page.locator(".gate-palette")).toBeVisible();
  }
  await expect(option).toBeChecked();
});
