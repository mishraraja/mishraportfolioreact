const {test,expect} = require("@playwright/test");
const themes = require("../src/data/themes.json");
test("reading controls persist and focus mode preserves access to themes", async ({page})=>{
  await page.goto("/?skipIntro=1");
  const open = page.getByRole("button",{name:"Change colour theme"});
  await open.focus();
  await open.press("Enter");
  const settings = page.locator(".reading-settings");
  await expect(page.locator(".dock__swatch")).toHaveCount(themes.length);
  await settings.locator("summary").click();
  await settings.getByLabel("Text size").selectOption("larger");
  await settings.getByLabel("Line spacing").selectOption("large");
  for(const label of ["High contrast","Easy reading font","Focus mode","Extra visual cues"]) await settings.getByLabel(label).check();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await expect(page.locator(".arrival__space")).toBeHidden();
  await page.goto("/learning?skipIntro=1");
  await expect(page.locator("html")).toHaveAttribute("data-focus","true");
  await expect(page.locator("html")).toHaveAttribute("data-size","larger");
  await open.click();
  for(const theme of themes){
    await page.getByRole("button",{name:"Theme: "+theme.label,exact:true}).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme",theme.id);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),theme.label).toBe(true);
  }
});
