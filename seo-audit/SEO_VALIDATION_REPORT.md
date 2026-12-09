# SEO validation report

## Current review — 9 December 2026

See [the current project review](../docs/PROJECT_REVIEW_2026_12_09.md) for final evidence. The November results below are historical and do not describe the current working tree.

The current build validates all 116 route documents automatically, including fallback links, social metadata and referenced assets. The local preview serves those documents at clean URLs. Missing URLs use a generated noindex 404 document; the catch-all Vercel rewrite has been removed. Offline learning now caches the canonical homepage rather than a redirect. Compatible dependency fixes cleared the reported advisories.

Final local checks passed: strict lint; 394 Jest tests; 9 chat tests; 4 offline-worker tests; production build/SEO/budgets; and the complete browser run (57 passed, 9 intentional skips, exit code 0). The desktop crawl covered 116 pages and 446 links with zero recorded errors. The previously intermittent WebKit resize measurement now waits for layout and passed in the final run.

Search Console, field CWV, Rich Results Test, live OAuth/AI and the deployed revision remain unverified. Local checks do not establish their status.

## Historical baseline — 14 November 2026

**Date:** 2026-11-14  
**Source baseline:** `d22020a`; changes described in the implementation log are local and not deployed.

| Check | Result | Evidence / limit |
|---|---|---|
| Production build | PASS | `npm.cmd run build`; Vite completed and postbuild generated manifest, sitemap, offline assets and budget checks. |
| Build route output | PASS | Generator reports 116 pages and creates route HTML files. `scripts/validate-seo-build.mjs` validates metadata for each generated document. |
| Generated titles/descriptions/canonicals/H1s | PASS | `node scripts/validate-seo-build.mjs`: 116 unique URLs, titles, descriptions and canonical URLs; all route files have fallback H1s. |
| Sitemap and robots content | PASS locally | Validator checked unique canonical-origin sitemap URLs and robots sitemap reference. PowerShell's XML parser accepted `build/sitemap.xml`. |
| Homepage JSON-LD | PASS syntax locally | Validator parsed homepage Person JSON-LD. Google Rich Results Test remains unverified. |
| Legacy Java guide redirect | PASS in configuration | `vercel.json` defines a permanent redirect to `/java/guide` and preserves query parameters. Vercel documents `permanent: true` as HTTP 308; live HTTP behavior is not verified because deployment was not performed. ([Vercel redirect configuration](https://vercel.com/docs/project-configuration/vercel-json)) |
| JS/CSS gzip budgets | PASS | Initial JS 172.8 KiB / 185 KiB; initial CSS 17.9 KiB / 25 KiB; all JS 555.7 KiB / 800 KiB. |
| Vite chunk advisory | ADVISORY | Main JS chunk is 534.6 KB minified before gzip. It does not exceed the enforced initial gzip budget; no measured CWV inference is made. |
| Jest CI suite | PASS | 15 suites, 394 tests passed. |
| Chat API suite | PASS | 9 tests passed. |
| Offline worker suite | PASS | 4 tests passed. |
| ESLint strict | PASS after fix | Initially failed on unused `Reveal` import in `src/sections/Experience.js`; import removed; `npm.cmd run lint` passed. |
| Playwright browser suite | PARTIAL | The initial start hit occupied port 4173, so server/config were made port-configurable. The dedicated desktop sitemap audit on port 4176 passed: 116 pages, 446 internal links observed, zero recorded page/asset errors. A concurrent full run marked one WebKit window-controls test failed, while an isolated rerun passed. Playwright did not print a final full-suite summary before the runner was interrupted, so overall suite status is incomplete. |
| Deployed site / HTTP status | NOT VERIFIED | Public-site reader could not access `rajamishra.me`; `npm.cmd run verify:live` was attempted but the sandbox returned `connect EACCES` to port 443. |
| Search Console status/indexing/query performance | NOT VERIFIED | No account connection or export. |
| PageSpeed / field Core Web Vitals | NOT VERIFIED | No PageSpeed Insights or Search Console report available. |
| Rich Results Test | NOT VERIFIED | External validator could not be submitted through available tools. Homepage Person JSON-LD parsed locally; eligibility and Google feature display are not established. |
| Mobile rendering/accessibility | PARTIAL | Selected narrow-mobile and WebKit interaction checks passed; the suite did not complete cleanly. Manual screen-reader, contrast and keyboard review remains. |

## Final local checks to retain

- `node scripts/validate-seo-build.mjs` checks all 116 generated documents for unique titles/descriptions, canonical consistency, fallback H1, noindex, robots sitemap reference and parseable homepage Person JSON-LD.
- Generated sitemap URLs were checked for uniqueness and canonical host; XML generation completed and parsed in the production build.
- Confirm homepage Person JSON-LD is absent from unrelated route fallbacks: generator removes it during route document generation.
- Check internal links from the generated fallback HTML and direct route serving after deployment.

## Manual owner actions

1. Re-run the complete Playwright suite on an isolated local port and capture its final summary; investigate the intermittent WebKit window-controls failure if it recurs.
2. From an authorized network, run `npm run verify:live` only when the deployed build is expected to match this commit. It compares asset bytes and representative routes.
3. In Search Console, verify the domain property; inspect sitemap processing, index coverage, representative URL inspection, canonical selection, manual actions, security issues, queries/pages and CWV.
4. Run PageSpeed Insights on the homepage, `/java/guide`, `/engineering`, and a representative problem page. Record mobile and desktop lab data separately from field data.
5. Use Rich Results Test / Schema Markup Validator on the live homepage and review warnings in Search Console.
