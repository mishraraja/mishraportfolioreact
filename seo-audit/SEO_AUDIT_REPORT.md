# SEO audit report

**Current follow-up:** [9 December project review](../docs/PROJECT_REVIEW_2026_12_09.md). The findings below record the November baseline; preview routing, automated SEO validation, dependency fixes, missing-page behavior and offline navigation have since been updated.

**Site:** `https://rajamishra.me/`  
**Repository commit audited:** `d22020a` (`Add related links to learning route fallbacks`)  
**Audit date:** 2026-11-14  
**Scope:** repository, production build output, route metadata generation, crawlability, content structure, accessibility signals, and available automated checks. Production deployment was not performed.

## Executive summary

The project is a React 19 + Vite client-rendered application hosted on Vercel. Its build generates standalone HTML route documents with route-specific title, description, canonical and social metadata, plus readable content fallbacks and internal links. The build currently emits 116 canonical URLs. The homepage identifies Raja Mishra as a Java backend developer and includes verified skill, experience, project, contact and learning sections.

The production build passed. The project’s initial JavaScript and CSS gzip budgets passed. Unit tests passed (394), chat tests passed (9), and offline-worker tests passed (4). Strict lint initially failed on an unused import; that import was removed and lint then passed. The dedicated desktop sitemap audit passed for 116 pages and 446 internal links with zero recorded page/asset errors. The full Playwright run remains partial because its runner did not produce a final summary and one concurrent WebKit test failed once; the same test passed in isolation. Live-site verification was attempted but network access returned `EACCES`, and no Search Console or keyword-provider data was connected.

No distinct `/about`, `/projects`, `/blog`, `/contact`, `/java-backend`, or `/spring-boot-developer` pages were created. The current homepage already has relevant profile sections, and the Java guide/hub cover the learning purpose. Creating near-duplicate keyword-target pages would fragment content and risk doorway-like duplication. Keep these as sections/hubs unless genuinely distinct, verified content is available.

## Architecture and crawlable route inventory

- Framework/build: React 19, Vite 8, React Router 7; `npm run build` outputs `build/`.
- Rendering: client-side React with build-time generated per-route HTML fallbacks. This is not SSR or hydrated SSG; React mounts with `createRoot` after the static fallback HTML is returned.
- Hosting: Vercel; `vercel.json` configures clean URLs, `/api/chat.js`, security headers and a catch-all SPA rewrite.
- Canonical origin: `https://rajamishra.me` from `scripts/site-config.mjs`.
- Public routes: homepage, learning and engineering routes, Java guide, Java hub/world/lab/revision/play routes, DSA hub/learning/radar routes and data-driven DSA problem pages. Build inventory contains 116 URLs.
- Homepage is section-led; profile, projects and contact are anchors/sections rather than separate routes.
- Route documents are generated in `scripts/gen-sitemap.mjs`, and the same route data drives sitemap URLs and static fallbacks.

## Findings by severity

| Severity | Finding | Status | Action |
|---|---|---|---|
| High | No connected Search Console export, keyword provider, or authenticated indexing data was available. | Not verified | Owner should inspect Domain property, URL Inspection, sitemap status, queries/pages, manual actions, security and CWV reports. |
| High | Public live site could not be fetched with the available web reader; no deployed asset/deployment comparison was made. | Not verified | Run `npm run verify:live` from a network-enabled environment after the expected deployment. It checks deployment equality, not indexing or rankings. |
| Medium | The browser suite did not start because configured port 4173 was reported occupied. | Failed to run | Free the port or use an isolated test port, then run `npm run test:browser`. |
| Medium | Vite warns that the main homepage JS chunk is 534.6 KB minified before gzip. Initial JS is 172.8 KiB gzip and within the enforced 185 KiB budget; all JS totals 555.7 KiB gzip within the 800 KiB budget. | Advisory | Profile the main bundle and split only if a measured user/performance bottleneck supports it. The notice alone does not prove a CWV failure. |
| Medium | Main route falls back to the app shell for unknown URLs via Vercel rewrite. The client displays a not-found view, but an HTTP 404 for unknown paths was not confirmed. | Needs host verification | Check unknown-path status in production and configure a real 404 response if Vercel serves it as 200. Avoid indexing soft-404s. |
| Low | Strict lint caught an unused `Reveal` import in `src/sections/Experience.js`. | Fixed | Removed the unused import; lint passes. |
| Low | Legacy `/java-project-guide` alias relied on a client-side React navigation. | Fixed in config, live unverified | Added a Vercel permanent redirect to `/java/guide` before the SPA rewrite; query parameters are preserved. |
| Low | Keyword mapping has candidate intent, not demand/competition metrics. | Documented | Validate against Search Console and Keyword Planner before committing to content based on demand. |
| Low | SEO metadata and route fallbacks are generated at build time. This is better for non-JavaScript crawlers than a bare app shell, but it is still not server rendering. | Existing mitigation | Preserve route-level output; consider SSR/SSG only if measured indexing, latency or product needs justify architecture work. |

## Existing strengths

- Homepage title, description, author, robots, canonical, Open Graph and Twitter metadata are present.
- Homepage has Person JSON-LD connected to the canonical profile and verified social profiles.
- Generated route documents receive distinct titles/descriptions/canonicals and remove homepage-only Person JSON-LD from other routes.
- Sitemap and robots.txt are generated after each build using the canonical origin; robots allows crawling and points to the sitemap.
- Route fallback HTML includes headings, summaries and internal links; the DSA and Java hubs link to children.
- Project images rendered by `ProjectCard` include alt text and explicit dimensions and are lazy-loaded.
- Vercel sets `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and a basic CSP.
- No analytics or Search Console integration identifiers were found in tracked source. This does not rule out a dashboard-side integration.

## Content and keyword strategy

The homepage should own the Raja Mishra identity and broad professional positioning. `/engineering` is the appropriate destination for project evidence; `/java/guide` and `/java` are the existing educational destinations. Do not split the 100 candidate queries into 100 pages. The CSV maps all candidates into seven intent groups and existing routes, while marking unavailable metrics honestly. The route-to-keyword intent mapping is in `SEO_KEYWORD_MAPPING.csv`; a content plan and article backlog are in `SEO_CONTENT_STRATEGY.md`.

Claims about work outcomes, customers, impact percentages, certifications or exact project architecture should only be added when Raja supplies verifiable details and confirms they can be public. Current content intentionally avoids employer name and location details per the repository’s profile comments.

## Implemented in this audit

- Removed the unused `Reveal` import that prevented strict lint from passing.
- Added a Vercel permanent redirect for the legacy Java guide URL, preserving query parameters.
- Made the local build preview and Playwright port configurable so a used default port does not prevent browser checks.
- Added `scripts/validate-seo-build.mjs` to check generated route metadata, sitemap URLs, robots.txt and homepage Person JSON-LD.
- Added this audit, compliance checklist, content strategy, 100-keyword candidate CSV/research file, implementation log, validation report and 90-day roadmap.
- Did not add duplicate landing pages, fabricate metrics, add dependencies, modify secrets, submit external forms or deploy.

## References

See `SEO_GOOGLE_COMPLIANCE.md` for the Google policy references and control-by-control status. Keyword limitations are documented in `SEO_KEYWORD_RESEARCH.md`.
