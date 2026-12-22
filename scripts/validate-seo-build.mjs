import { readFile } from "node:fs/promises";
import path from "node:path";
import { CANONICAL_SITE_URL } from "./site-config.mjs";

const build = path.resolve("build");
const sitemap = await readFile(path.join(build, "sitemap.xml"), "utf8");
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (!locations.length) throw new Error("Sitemap has no URL entries.");
if (new Set(locations).size !== locations.length) throw new Error("Sitemap contains duplicate URLs.");

const titles = new Set();
const descriptions = new Set();
const routePaths = new Set(locations.map((location) => new URL(location).pathname));
for (const file of ["src/chat/site-index.json", "src/search/extras.json"]) {
  const ids = new Set();
  const entries = JSON.parse(await readFile(file, "utf8"));
  for (const { id, title, href, text } of entries) {
    const url = new URL(href, CANONICAL_SITE_URL);
    if (!id || ids.has(id) || !title?.trim() || !text?.trim() ||
        url.origin !== CANONICAL_SITE_URL || !routePaths.has(url.pathname)) {
      throw new Error("Invalid or duplicate content in " + file + ": " + id + " " + href);
    }
    ids.add(id);
  }
  if (!entries.some(item => item.href === "/java/system-design")) throw new Error("Playground missing in " + file);
}
const checkedAssets = new Set();
for (const location of locations) {
  const url = new URL(location);
  if (url.origin !== CANONICAL_SITE_URL) throw new Error(`Non-canonical sitemap origin: ${location}`);
  const file = path.join(build, url.pathname === "/" ? "index.html" : `${url.pathname.slice(1).replace(/\/$/, "")}.html`);
  const html = await readFile(file, "utf8");
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
  const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"\s*\/>/)?.[1]?.trim();
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"\s*\/>/)?.[1];
  if (!title || !description || !/<h1\b/.test(html)) throw new Error(`Missing title, description, or fallback H1: ${url.pathname}`);
  if (canonical !== location) throw new Error(`Canonical mismatch: ${url.pathname} (${canonical})`);
  if (titles.has(title)) throw new Error(`Duplicate page title: ${title}`);
  if (descriptions.has(description)) throw new Error(`Duplicate meta description: ${url.pathname}`);
  titles.add(title);
  descriptions.add(description);
  if (/name="robots"[^>]*noindex/i.test(html)) throw new Error(`Unexpected noindex on sitemap URL: ${url.pathname}`);
  for (const [attribute, key, expected] of [
    ["property", "og:url", canonical],
    ["property", "og:title", title],
    ["property", "og:description", description],
    ["name", "twitter:title", title],
    ["name", "twitter:description", description],
  ]) {
    const value = html.match(new RegExp(`<meta\\s+${attribute}="${key}"\\s+content="([^"]*)"`))?.[1];
    if (value !== expected) throw new Error(`Missing or inconsistent ${key}: ${url.pathname}`);
  }
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const data = JSON.parse(match[1]);
    if (url.pathname !== "/" && data["@type"] === "Person") throw new Error(`Homepage Person schema copied onto ${url.pathname}`);
  }
  for (const match of html.matchAll(/<a\b[^>]*\bhref="(\/[^"]*)"/g)) {
    const target = new URL(match[1], CANONICAL_SITE_URL);
    if (target.origin !== CANONICAL_SITE_URL || !routePaths.has(target.pathname)) throw new Error(`Unknown fallback link from ${url.pathname}: ${match[1]}`);
  }
  for (const match of html.matchAll(/(?:src|href)="(\/(?:assets\/[^"?#]+|social-card\.png|favicon\.svg))"/g)) {
    if (checkedAssets.has(match[1])) continue;
    const asset = await readFile(path.join(build, match[1].slice(1)));
    if (!asset.length) throw new Error(`Empty public asset: ${match[1]}`);
    checkedAssets.add(match[1]);
  }
}

const robots = await readFile(path.join(build, "robots.txt"), "utf8");
if (!robots.includes(`Sitemap: ${CANONICAL_SITE_URL}/sitemap.xml`)) throw new Error("robots.txt sitemap URL is missing or non-canonical.");

const vercel = JSON.parse(await readFile("vercel.json", "utf8"));
const legacyRedirect = vercel.redirects?.find((redirect) => redirect.source === "/java-project-guide");
if (legacyRedirect?.destination !== "/java/guide" || legacyRedirect.permanent !== true) {
  throw new Error("The legacy Java guide URL must permanently redirect to /java/guide.");
}
if (Object.hasOwn(legacyRedirect, "preserveQueryParams")) throw new Error("preserveQueryParams is not supported in standard Vercel redirects; query parameters pass through automatically.");

const home = await readFile(path.join(build, "index.html"), "utf8");
const missing = await readFile(path.join(build, "404.html"), "utf8");
if (!/name="robots"[^>]*noindex/.test(missing) || !missing.includes("<h1>Page not found</h1>")) throw new Error("Missing crawl-safe 404 document.");
if (vercel.rewrites?.some((rewrite) => /index(?:\.html)?$/.test(rewrite.destination))) throw new Error("A catch-all app rewrite would turn unknown URLs into soft 404s.");
const personJsonLd = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
if (!personJsonLd || JSON.parse(personJsonLd.trim())?.["@type"] !== "Person") throw new Error("Homepage Person JSON-LD is missing or invalid.");
console.log(`SEO build checks passed: ${locations.length} unique sitemap URLs, titles, descriptions, canonicals, fallback H1s and links, social metadata, ${checkedAssets.size} referenced assets, robots.txt, homepage Person JSON-LD, and the legacy Java redirect config.`);
