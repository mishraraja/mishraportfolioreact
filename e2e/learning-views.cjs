// Select a component in the responsive diagram/explanation workspace.
async function diagramView(page) {
  await page.locator(".simulator__studio").waitFor({state:"visible"});
  const button = page.getByRole("button", {name:"Diagram",exact:true});
  if (await button.isVisible()) await button.click();
}
async function explanationView(page) {
  await page.locator(".simulator__studio").waitFor({state:"visible"});
  const button = page.getByRole("button", {name:"Explanation",exact:true});
  if (await button.isVisible()) await button.click();
}
async function explore(page,name) {
  await diagramView(page);
  await page.locator(".ray-node").filter({has:page.getByText(name.replace(/^(Explore|Explain) /,""),{exact:true})}).click();
}
module.exports={diagramView,explanationView,explore};
