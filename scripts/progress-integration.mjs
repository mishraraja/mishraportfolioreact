// Real Firebase SDK + Auth/Firestore emulators + browser UI. No production data.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

assert.ok(process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST, "Start the Auth and Firestore emulators first.");
const origin = "http://127.0.0.1:4174";
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "--port", "4174", "--strictPort", "--host", "127.0.0.1"], {
  windowsHide: true, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env,
    REACT_APP_FIREBASE_API_KEY: "demo-public-key", REACT_APP_FIREBASE_AUTH_DOMAIN: "localhost",
    REACT_APP_FIREBASE_PROJECT_ID: "demo-learning-progress", REACT_APP_FIREBASE_APP_ID: "demo-learning-app", REACT_APP_FIREBASE_EMULATORS: "true" },
});
let serverOutput = "";
server.stdout.on("data", data => { serverOutput = (serverOutput + data).slice(-4000); });
server.stderr.on("data", data => { serverOutput = (serverOutput + data).slice(-4000); });
let browser;
const errors = [];
async function login(page, email, create = false) {
  return page.evaluate(async ({email, create}) => {
    const {authService} = await import("/src/learning/useGoogleAuth.js");
    const auth = await authService();
    const result = await auth[create ? "createUserWithEmailAndPassword" : "signInWithEmailAndPassword"](auth.instance, email, "emulator-test-password");
    return result.user.uid;
  }, {email, create});
}
async function accountState(page) {
  return page.evaluate(async () => {
    const {authService} = await import("/src/learning/useGoogleAuth.js");
    const auth = await authService();
    return {uid: auth.instance.currentUser.uid, token: await auth.instance.currentUser.getIdToken()};
  });
}
async function document(page, kind, uid) {
  const account = await accountState(page);
  const response = await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/projects/demo-learning-progress/databases/(default)/documents/users/${uid || account.uid}/learning/${kind}`, {headers:{Authorization:"Bearer " + account.token}});
  return {status:response.status,data:await response.json()};
}
async function saved(page) {
  await expect.poll(() => page.evaluate(async () => (await import("/src/learning/progressStore.js")).syncState().state), {timeout:15000}).toBe("saved");
}
try {
  let ready = false;
  for(let i=0;i<100;i++) {
    if (server.exitCode !== null) throw new Error("Dev server failed: " + serverOutput);
    try { if((await fetch(origin)).ok) {ready=true;break;} } catch { /* Wait for the local process. */ }
    await new Promise(resolve=>setTimeout(resolve,200));
  }
  assert.ok(ready,"Dev server did not start: " + serverOutput);
  await mkdir("playwright-report",{recursive:true});
  browser = await chromium.launch();
  const context = await browser.newContext({viewport:{width:1366,height:900},reducedMotion:"reduce"});
  const page = await context.newPage();
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(origin + "/?skipIntro=1");
  const alice = await login(page,"alice-learning@example.test",true);
  await saved(page);
  await page.goto(origin + "/java/guide?skipIntro=1");
  const firstLesson = page.locator('.jguide-lesson').first();
  await firstLesson.locator("summary").click();
  await firstLesson.getByRole("button",{name:"Mark lesson reviewed",exact:true}).click();
  await expect(firstLesson.getByRole("button",{name:"Mark as not reviewed"})).toBeVisible();
  await saved(page);
  const guide = await document(page,"guide");
  assert.equal(guide.status,200);
  assert.equal(guide.data.fields.value.mapValue.fields.reviewed.arrayValue.values.length,1);
  console.log("PASS browser action → authenticated SDK → private database → reviewed lesson");
  await page.goto(origin + "/gate/learn/logic?skipIntro=1");
  await page.getByRole("checkbox", {name:/I can explain/}).check();
  await saved(page);
  const gate = await document(page,"gate");
  assert.equal(gate.status,200);
  assert.equal(gate.data.fields.value.mapValue.fields.lessons.mapValue.fields.logic.booleanValue,true);
  await page.goto(origin + "/gate/test/mock-1?skipIntro=1");
  await saved(page);
  await page.getByRole("checkbox", {name:/I have read the instructions/}).check();
  await page.getByRole("button",{name:/Start Mock 01/}).click();
  await page.locator('.gate-options input[value="A"]').check();
  await page.getByRole("button", {name:"Save & Next", exact:true}).click();
  await expect(page.locator(".gate-cbt-question")).toHaveAttribute("aria-label", "Question 2");
  await saved(page);
  const draft = await document(page,"gate");
  assert.equal(draft.data.fields.value.mapValue.fields.exams.mapValue.fields["mock-1"].mapValue.fields.responses.mapValue.fields["mock-1-q1"].arrayValue.values[0].stringValue,"A");
  console.log("PASS GATE lesson and timed-test response → authenticated SDK → private database");

  await page.goto(origin + "/java/simulator?chapter=runtime&skipIntro=1");
  for(let i=0;i<3;i++) await page.getByRole("button",{name:"Next step",exact:false}).click();
  await saved(page);
  const checkpoint = await document(page,"simulator");
  assert.equal(checkpoint.data.fields.value.mapValue.fields.runtime.mapValue.fields.position.integerValue,"3");
  await page.goto(origin + "/learning?skipIntro=1");
  await saved(page);
  await expect(page.locator(".learning-stats > div").first().locator("dd")).toContainText("1");
  await expect(page.locator('.learning-track').filter({hasText:"Guide lessons reviewed"})).toContainText("1 /");
  await expect(page.locator('.learning-resume')).toContainText("Java runtime");
  const Axe = AxeBuilder.default || AxeBuilder;
  const report = await new Axe({page}).include("#main").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
  assert.deepEqual(report.violations,[]);
  await page.screenshot({path:"playwright-report/progress-desktop.png",fullPage:true});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:"playwright-report/progress-mobile.png",fullPage:true});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  console.log("PASS progress dashboard, daily streak, unfinished work and desktop/mobile accessibility");
  await context.close();

  const second = await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
  const returning = await second.newPage();
  await returning.goto(origin + "/?skipIntro=1");
  await login(returning,"alice-learning@example.test");
  await saved(returning);
  await returning.getByRole("button", {name:/Learning reminders and progress/}).click();
  await expect(returning.getByRole("complementary",{name:"Resume learning"})).toContainText("Java runtime");
  await returning.goto(origin + "/java/simulator?chapter=runtime&skipIntro=1");
  await expect(returning.getByRole("progressbar",{name:"Walkthrough progress"})).toHaveAttribute("value","4");
  console.log("PASS new browser/device sign-in restores chapter, exact step and account progress");
  await returning.goto(origin + "/gate/test/mock-1?skipIntro=1");
  await expect(returning.locator(".gate-cbt-question")).toHaveAttribute("aria-label", "Question 2");
  await returning.getByRole("button", {name:"Previous", exact:true}).click();
  await expect(returning.locator('.gate-options input[value="A"]')).toBeChecked();
  await returning.goto(origin + "/gate/learn/logic?skipIntro=1");
  await expect(returning.getByRole("checkbox",{name:/I can explain/})).toBeChecked();
  await returning.goto(origin + "/java/simulator?chapter=runtime&skipIntro=1");
  await returning.evaluate(async()=>{const auth=await(await import("/src/learning/useGoogleAuth.js")).authService();await auth.signOut(auth.instance);});
  await login(returning,"bob-learning@example.test",true);
  await saved(returning);
  const leaked = await document(returning,"guide",alice);
  assert.equal(leaked.status,403);
  await expect(returning.getByRole("progressbar",{name:"Walkthrough progress"})).toHaveAttribute("value","1");
  await returning.goto(origin + "/learning?skipIntro=1");
  await expect(returning.locator('.learning-track').filter({hasText:"Guide lessons reviewed"})).toContainText("0 /");
  await expect(returning.locator(".learning-stats > div").first().locator("dd")).toContainText("0");
  console.log("PASS account switching clears prior account UI and database rejects cross-account reads");
  assert.deepEqual(errors,[]);
  await second.close();
} finally {
  await browser?.close();
  server.kill();
}
