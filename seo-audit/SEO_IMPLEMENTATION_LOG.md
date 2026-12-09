# SEO implementation log

## Follow-up — 9 December 2026

- Added the existing SEO validator to the production build and exposed `npm run test:seo` and the combined `npm run check` command.
- Extended validation to cover social metadata, fallback links, referenced assets, route-specific structured data and the noindex 404 document.
- Fixed malformed hub labels and repeat sitemap generation; route fallbacks remain specific to their pages after regeneration.
- Fixed production preview clean URLs, permanent redirects, malformed-path handling, HEAD responses and missing-file handling.
- Generated a real `404.html`, removed the catch-all Vercel rewrite and added nested arcade not-found routes. Recovery navigation clears noindex and restores canonicals.
- Removed the unsupported `preserveQueryParams` field from the standard Vercel redirect; query parameters pass through automatically. Added the published schema reference.
- Fixed offline navigation with clean URLs by caching `/` rather than redirected `/index.html`.
- Applied compatible security updates to the dependency lockfile and raised the declared minimum versions for Router, glob and minimatch. The earlier “no dependency changes” statement below applies only to the November pass.
- Added HTTP metadata/missing-page regressions and replaced the immediate WebKit resize measurement with an assertion that waits for the layout.
- Updated the roadmap, README and setup notes. Final evidence and owner actions are in [the current project review](../docs/PROJECT_REVIEW_2026_12_09.md).

## Original pass — 14 November 2026

**Date:** 2026-11-14  
**Starting commit:** `d22020a Add related links to learning route fallbacks`

## Changes made

- `src/sections/Experience.js`: removed unused `Reveal` import. Strict ESLint treated the warning as a failure; the remaining imports are used.
- `vercel.json`: added a permanent `/java-project-guide` → `/java/guide` redirect before the SPA rewrite, preserving query parameters.
- `scripts/serve-build.mjs`, `playwright.config.cjs`: support `PORT` so local browser checks can run on an available isolated port.
- `scripts/validate-seo-build.mjs`: added a dependency-free post-build audit for all sitemap documents, unique titles/descriptions, canonical URLs, fallback H1s, robots sitemap and homepage Person JSON-LD.
- `SEO_GOOGLE_COMPLIANCE.md`: added root-level policy/control review requested by the assignment.
- `seo-audit/SEO_AUDIT_REPORT.md`: recorded repository and validation findings, severities and limitations.
- `seo-audit/SEO_KEYWORD_RESEARCH.md`: documented 100 candidate queries, grouping and research limitations.
- `seo-audit/SEO_KEYWORD_MAPPING.csv`: mapped 100 candidates to existing pages with intent, audience, priority, format and data fields.
- `seo-audit/SEO_CONTENT_STRATEGY.md`: defined route purposes and a content/editorial plan.
- `seo-audit/SEO_VALIDATION_REPORT.md`: recorded build/test results and unverified checks.
- `seo-audit/SEO_90_DAY_ROADMAP.md`: laid out weekly work and Search Console review steps.

## Decisions

- No duplicate pages or keyword landing pages were added. Current content already has home profile sections, an engineering route, Java hubs/guide, DSA, and learning routes.
- No new structured data types were added. Existing Person JSON-LD is homepage-only; page eligibility and claims require more evidence than adding generic schema.
- No external analytics, Search Console credentials, API keys or dependencies were added.
- No production deployment or external submission was performed.

## Dependencies

No dependencies were added, upgraded or removed.
