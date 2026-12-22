import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import serve from "./serve-build.mjs";

const sitemap = await readFile("build/sitemap.xml", "utf8");
const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => new URL(match[1]).pathname);
const routes = process.argv.slice(2);
if (!paths.length || routes.some(route => !paths.includes(route))) throw new Error("Expected built sitemap paths.");
const width = Number(process.env.AUDIT_WIDTH || 1280);
const base = "http://127.0.0.1:" + (process.env.PORT || 4173);
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const close = await serve();
let browser;
let failed = 0;
let checked = 0;
try {
  browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  for (const path of routes.length ? routes : paths) {
    await page.goto(base + path + "?skipIntro=1");
    await page.locator("main h1").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const { violations } = await new AxeBuilder({ page }).withTags(tags).analyze();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    if (violations.length || overflow) {
      failed++;
      if (overflow) console.error(path, "horizontal overflow");
      for (const rule of violations) {
        console.error(path, rule.id, rule.helpUrl, rule.nodes.map(node => node.target));
      }
    }
    checked++;
  }
  console.log(checked, "pages checked at", width, "pixels.", failed, "pages with automated findings.");
  if (failed) process.exitCode = 1;
} finally {
  await browser?.close();
  await close();
}
