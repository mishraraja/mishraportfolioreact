# 90-day SEO roadmap

This schedule builds on existing routes and content. It does not promise a ranking outcome. Prioritize usefulness, accurate claims, technical stability and measured visitor behavior.

## Current implementation status — 9 December 2026

- Local browser checks support an isolated port through `PORT`; the preview now serves generated route HTML and clean-URL redirects.
- Every production build runs `npm run test:seo` for all 117 sitemap documents, including canonical URLs, social metadata, fallback links, referenced assets and structured data. The new Java simulator has its own canonical route and static learning summary.
- Fixed malformed Java/DSA hub titles, repeat sitemap generation, missing nested-route recovery, and noindex handling on missing pages.
- Generated `404.html` and removed the catch-all rewrite; local HTTP tests confirm real 404 responses for missing routes.
- Fixed offline navigation under clean URLs by caching `/` instead of the redirected `/index.html` response.
- Updated vulnerable dependencies with compatible fixes. Search Console, field Core Web Vitals and owner-approved project facts remain external work.
- Maintenance baseline: 57 browser checks passed, 9 intentional skips, zero failures; that crawl covered 116 pages and 446 links. Commit `3a9d991` was subsequently pushed to `main`, passed GitHub CI/browser checks and was verified live on `rajamishra.me` by commit and asset hashes.
- The follow-up simplifies the homepage and Java learning path, adds nine simulator chapters, and offers eight brightness/color palettes with Light as the default. See [learning studio verification](../docs/LEARNING_STUDIO.md) for the current build, browser results and model boundaries.
- Initial simulator release: 72 browser checks passed, 9 intentional skips; the crawl covered all 117 pages and 445 distinct links. Unit tests: 401 passed. Chat, offline, lint, production SEO and bundle budgets also passed.
- Reading and ray-diagram follow-up: header-contained utilities, a compact chat logo, nine interactive architecture diagrams, memory cues and easier chapter navigation. Browser coverage expands to 78 applicable cases; see the learning-studio notes for full-run and corrected terminal-flow evidence.
- See [the current project review](../docs/PROJECT_REVIEW_2026_12_09.md) for final verification evidence and remaining setup.

The weekly items below are an editorial and measurement plan; they are not all coding tasks or completed work.

| Week | Work | Evidence / outcome |
|---|---|---|
| 1 | Verify Search Console domain property, sitemap status, selected canonicals, indexing, manual actions and security. | Save baseline export of queries, pages, clicks, impressions, CTR and position. |
| 2 | Run live URL Inspection on homepage, engineering, Java guide, Java hub and representative DSA routes. | Note crawl/render/index status and Google-selected canonical; request recrawl only for high-value changed pages. |
| 3 | Port selection and preview routing are implemented. Repeat desktop, mobile, WebKit and accessibility checks after significant changes. | Record complete suite results in the current project review; include deliberate skips and manual accessibility limits. |
| 4 | Run PageSpeed Insights on priority routes; separate lab data from field data. | Baseline LCP, INP, CLS, FCP and TTFB with test date/device. |
| 5 | Review homepage copy, profile facts, contact details and project disclosure approval with Raja. | Approved fact sheet; remove any stale or unsupported claim. |
| 6 | Improve the `/engineering` case studies using approved architecture choices, constraints and outcomes. | Two or more detailed, approved project stories if source facts exist; otherwise record what is missing. |
| 7 | Review Java guide for version-sensitive statements and add scope/version notes only where content was actually checked. | Editorial review with code examples validated. |
| 8 | Publish one request-lifecycle lesson from the Java learning material if the examples are original and tested. | Useful article with examples, diagrams and links to related labs. |
| 9 | Publish one focused Java concurrency lesson using existing interactive labs. | Reader goal, runnable/traceable example, accurate caveats, related links. |
| 10 | Review internal links and navigation using actual user journeys and crawler output. | Every priority page reachable by meaningful anchor links; no keyword-stuffed anchors. |
| 11 | Refresh metadata only where Search Console impressions and low CTR indicate a clear snippet opportunity. | Record old/new title or description and compare later; no guarantee of display. |
| 12 | Review query/page performance and identify terms/pages with genuine impressions or unanswered user intent. | Evidence-backed content backlog; exclude irrelevant queries. |
| 13 | Consolidate learnings and set next-quarter priorities. | Compare baseline vs. current metrics, technical defects, content engagement and deployment state. |

## Ongoing cadence

- Check indexing and security issues weekly during the first month, then monthly if stable.
- Review queries, pages and CTR monthly; avoid reacting to day-to-day rank fluctuations.
- Review version-sensitive Java/Spring/database content at release changes or quarterly, whichever is sooner.
- Re-run build, CI, browser and accessibility checks for route or content-template changes.
- Pursue GitHub, LinkedIn, open-source and community visibility only through authentic contributions; do not buy links, automate outreach or submit spam directories.
