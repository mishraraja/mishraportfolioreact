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
    await expect(page.locator("html")).toHaveAttribute("data-mode",theme.id);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),theme.label).toBe(true);
  }
});

test("system mode tracks the OS while explicit modes survive changes and reloads", async ({page})=>{
  await page.emulateMedia({colorScheme:"light"});
  await page.goto("/?skipIntro=1");
  const root = page.locator("html");
  const open = page.getByRole("button",{name:"Change colour theme"});
  await expect(root).toHaveAttribute("data-mode","system");
  await expect(root).toHaveAttribute("data-theme","light");
  await page.emulateMedia({colorScheme:"dark"});
  await expect(root).toHaveAttribute("data-theme","dark");
  await open.click();
  await page.getByRole("button",{name:"Theme: Light",exact:true}).click();
  await page.reload();
  await expect(root).toHaveAttribute("data-mode","light");
  await expect(root).toHaveAttribute("data-theme","light");
  await page.emulateMedia({colorScheme:"light"});
  await page.emulateMedia({colorScheme:"dark"});
  await expect(root).toHaveAttribute("data-theme","light");
  await open.click();
  await page.getByRole("button",{name:"Theme: System",exact:true}).click();
  await expect(root).toHaveAttribute("data-theme","dark");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content","#0b1023");
});
