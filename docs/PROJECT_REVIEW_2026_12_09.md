# Project review — 9 December 2026

This review records the maintenance baseline, including the SEO work already in progress. Earlier October and November reports remain historical records. Maintenance commit `3a9d991` was subsequently pushed to `main`; GitHub CI and browser checks passed, Vercel reported production ready, and live verification matched the commit and asset hashes on `rajamishra.me`. The later layout, themes and simulator changes are documented in [Learning studio](LEARNING_STUDIO.md).

## Reviewed areas

- Package dependencies and lockfile, lint, Jest, chat API and offline-worker checks.
- App shell, portfolio content, contact actions, navigation, nested Java/DSA routes, learning progress and backup boundaries.
- Production build, generated HTML, canonical/social metadata, fallback navigation, sitemap, robots and structured data.
- Local production serving, Vercel configuration and existing CI/browser/performance workflows.
- Browser interactions for desktop Chromium, 320px mobile Chromium and mobile WebKit, plus the desktop crawl of all 116 sitemap URLs.

Automated coverage does not establish correctness of every educational explanation, personal claim, third-party destination, screen-reader interaction or external service.

## Fixes

| Area | Change and reason |
| --- | --- |
| Dependencies | Applied compatible fixes for the audit's 16 affected packages (including two critical advisories). React Router is 7.18.7; cross-spawn 7.1.2; glob 14.0.9; minimatch 11.0.12; Terser 5.51.4; websocket-driver 0.8.3; websocket-extensions 0.3.0; ws 8.23.1. Raised declared Router/glob/minimatch minimums to the reviewed versions. |
| Preview routing | Serve generated route HTML at clean URLs. Exercise permanent redirects with query strings. Missing assets/API paths return 404, malformed encoded paths return 400, and HEAD returns headers without a body. |
| Offline learning | Cache `/` as the app document. The previous `/index.html` URL redirects with clean URLs, and Chromium rejected that cached redirected response during offline navigation. Added a browser assertion that the saved app exists and is not redirected. |
| Real missing pages | Generate `404.html` with a useful fallback and noindex. Removed the catch-all Vercel rewrite because every supported public route already has a generated HTML document. Unknown URLs can receive HTTP 404. |
| Client routing | Added catch-all views inside both arcades, where deeper invalid paths previously rendered empty content. Missing worlds/labs/problems receive noindex; recovery links restore indexability and canonical metadata on valid routes. |
| SEO generation | Named the Java and DSA hubs explicitly, removing empty prefixes and leading separators from titles. Marked generated root content so repeat sitemap generation preserves each route's own fallback rather than copying homepage content. |
| SEO regression checks | Every production build now validates 116 sitemap documents, titles/descriptions/canonicals, social metadata, fallback links, referenced assets, noindex boundaries, homepage Person JSON-LD and the legacy redirect. Added HTTP checks before JavaScript executes. |
| Deployment config | Removed unsupported `preserveQueryParams` from the standard redirect object and added the schema reference. Standard Vercel redirects forward query parameters automatically. |
| Maintenance | Added `npm run check` and `npm run test:seo`; updated the README and SEO roadmap; removed the stale fixed chat-entry count from setup instructions. |
| Browser reliability | WebKit's resize test previously compared bounding boxes before layout updated. It now waits for the expanded geometry and verifies the open animation has finished before taking its baseline. |

The redirect and clean-URL behavior was checked against [Vercel configuration documentation](https://vercel.com/docs/project-configuration/vercel-json), [the published configuration schema](https://openapi.vercel.sh/vercel.json), and [redirect query-string behavior](https://vercel.com/docs/routing/redirects#redirect-the-production-vercelapp-hostname). Hosted route documents and deployment assets were subsequently verified for maintenance commit `3a9d991`.

## Verification

| Check | Result |
| --- | --- |
| Strict ESLint | Passed; warnings are errors. |
| Jest | 394 tests passed across 15 suites. |
| Chat API/search | 9 tests passed; provider responses are mocked in these checks. |
| Offline worker | 4 tests passed, including root/deep-link fallback and cache cleanup. |
| Production build / SEO | Passed for 116 sitemap routes. |
| Repeat sitemap generation | Homepage, Java/DSA hubs and representative guide/problem documents retained identical SHA-256 hashes after regeneration; SEO validation passed again. |
| Gzip budgets | Initial JS 173.7 / 185 KiB; CSS 17.9 / 25 KiB; all JS 556.5 / 800 KiB. |
| Dependency tree | `npm ls --all` passed with no invalid dependency errors. |
| Security audit | Compatible fix installation reported zero known vulnerabilities on this date. |
| Production browser suite | 57 passed, 9 deliberately skipped, zero failures; completed in 6.5 minutes with exit code 0 on port 4189. Desktop Chromium, 320px Chromium and mobile WebKit were exercised. |
| Full browser crawl | All 116 sitemap pages rendered; 446 distinct links collected; zero recorded page/asset/link errors. |
| Visual spot checks | Inspected desktop homepage/learning and narrow-mobile homepage/terminal screenshots; no blocking layout defect observed. |

Four desktop-only checks (laptop layout, native cursor, HTTP metadata and full crawl) account for eight skipped mobile instances. The ninth skip is WebKit's service-worker offline simulation; both Chromium profiles passed offline navigation and removal. The final run includes the corrected WebKit resize assertion, real HTTP 404/recovery checks and query-preserving redirects. Earlier exploratory runs exposed the offline and resize-test defects; those incomplete runs are not the final result.

Repeat the checks using Node 22.18+ in the Node 22 line, or Node 24.11+:

```sh
npm ci
npm run check
npm audit --audit-level=moderate
npx playwright install chromium webkit
npm run test:browser -- --workers=1
```

For a busy default port, set `PORT` for the browser run. In PowerShell:

```powershell
$env:PORT = '4188'
npm.cmd run test:browser -- --workers=1
```

Build once before the browser run; do not rebuild while its server is running. Preview serving covers this repository's static routes and redirect, not a full Vercel emulator or a live Gemini endpoint.

## Remaining owner or hosted work

| Area | Remaining work |
| --- | --- |
| Deployment | Push/deploy the reviewed revision, then run `npm run verify:live`. Verify clean URLs, unknown-path HTTP 404, redirect query strings, API behavior and offline updates on the actual host. |
| Search Console | Verify the domain property, submit/check sitemap processing, inspect canonical selection and indexing, and collect query/page data. No account data was available in this review. |
| Performance | Collect dated PageSpeed/mobile/desktop and field CWV evidence. Passing gzip budgets does not establish CWV. |
| Google sign-in | Supply the deployment's Firebase public configuration, enable the provider and authorize the real domains. Live OAuth remains unverified. |
| Optional AI chat | Enable only with server-side Gemini credentials and a deliberately chosen available model. Local search works without it; no live provider request was made. |
| Progress sync | Browser-local progress and JSON transfers are implemented. Account-owned storage/cloud sync remains a separate feature requiring a data model, backend and offline conflict policy. |
| Project evidence | Three historical projects still lack supplied public repository/live links. Add only real links and approved project details; review the existing government's endpoint certificate if it remains problematic. |
| Editorial work | Verify version-sensitive Java/Spring/database explanations and original examples before adding review dates or publishing roadmap articles. The keyword list contains candidates, not measured search demand. |
| Accessibility | Automated axe and keyboard interaction coverage is supplemented by the existing suite; manual assistive-technology testing is still needed. |

No secrets, missing project URLs, employment facts, ranking metrics or cloud-sync behavior were invented. Contact remains email-based, and the API console and Java labs remain explicitly described browser simulations.
