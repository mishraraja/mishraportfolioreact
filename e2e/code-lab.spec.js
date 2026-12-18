const {test, expect} = require("@playwright/test");

test("Java compiles in a worker and supports input, grading, errors and cancellation", async ({ page }, info) => {
  test.skip(info.project.name !== "chromium-desktop", "Run the compiler once per build.");
  test.setTimeout(180000);
  await page.goto("/learning/code?skipIntro=1");
  const lab = page.locator(".study-card");
  const output = lab.getByRole("status");
  const run = lab.getByRole("button", { name: "Run Java" });
  await lab.getByLabel("Standard input").fill("Anjali");
  await run.click();
  await expect(output).toContainText("Hello, Anjali", {timeout:65000});
  await lab.getByLabel("Main.java").fill("public class Main { noSuchType }");
  await run.click();
  await expect(output.locator("pre")).toBeVisible({timeout:65000});
  await expect(output).not.toContainText("Finished with no output");
  await lab.getByLabel("Main.java").fill("public class Main { public static void main(String[] args) { while(true){} } }");
  await run.click();
  await lab.getByRole("button", { name: "Stop" }).click();
  await expect(output).toContainText("Stopped.");
  await page.goto("/learning/code?topic=square&skipIntro=1");
  await expect(lab.getByLabel("Exercise")).toHaveValue("1");
  await lab.getByRole("textbox").fill("return n * n;");
  await lab.getByRole("button", {name:"Run tests"}).click();
  await expect(output).toContainText("All tests passed", {timeout:65000});
});
