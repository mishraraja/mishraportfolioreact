const { test, expect } = require("@playwright/test");
const { readFileSync } = require("node:fs");

test("every sitemap URL serves its own metadata before JavaScript runs", async ({ request }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "HTTP output is independent of the browser.");
  const locations = [...readFileSync("build/sitemap.xml", "utf8").matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]));
  for (const url of locations) {
    const response = await request.get(url.pathname);
    expect(response.status(), url.pathname).toBe(200);
    expect(response.headers()["content-type"]).toBe("text/html");
    const html = await response.text();
    expect(html, url.pathname).toContain(`<link rel="canonical" href="${url.href}"`);
    expect(html, url.pathname).toContain("<h1>");
    if (url.pathname !== "/") expect(html, url.pathname).not.toContain('"@type": "Person"');
  }
  const legacy = await request.get("/java-project-guide?from=bookmark", { maxRedirects: 0 });
  expect(legacy.status()).toBe(308);
  expect(legacy.headers().location).toBe("/java/guide?from=bookmark");
  const clean = await request.get("/java/guide.html?from=bookmark", { maxRedirects: 0 });
  expect(clean.status()).toBe(308);
  expect(clean.headers().location).toBe("/java/guide?from=bookmark");
  expect((await request.get("/assets/missing.js", { headers: { Accept: "text/html" } })).status()).toBe(404);
  expect((await request.get("/api/missing", { headers: { Accept: "text/html" } })).status()).toBe(404);
  expect((await request.get("/%E0%A4%A")).status()).toBe(400);
  const head = await request.head("/java/guide");
  expect(head.status()).toBe(200);
  expect(await head.body()).toHaveLength(0);
});

test("missing pages display recovery links and do not leave noindex on valid pages", async ({ page }) => {
  for (const path of ["/missing", "/dsa/missing", "/java/missing", "/java/lab/missing", "/dsa/learn/missing/deep", "/java/play/missing/deep"]) {
    const response = await page.goto(path + "?skipIntro=1");
    expect(response.status()).toBe(404);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const recovery = page.locator('main a[href="/"], main a[href="/dsa"], main a[href="/java"], main a[href="/java/labs"]').first();
    await recovery.click();
    await expect(page.locator("main h1").first()).toBeVisible();
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://rajamishra.me" + new URL(page.url()).pathname);
  }
});
