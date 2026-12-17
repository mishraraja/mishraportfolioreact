# Google Search compliance review

The original review was conducted on 14 November 2026. The local build checks
were repeated on 17 December 2026 for 216 sitemap pages, including GATE CS, AWS, system design and the Arcade walkthroughs.
The external checks below remain separate.

**Status key:** Pass = locally verified; Partial = implementation exists but full external behavior is unverified; Not verified = needs live/Google tooling. This is an engineering review, not a guarantee of indexing, rankings, or rich results.

| Guidance | Implementation / status | Validation needed |
|---|---|---|
| Search Essentials and helpful, reliable, people-first content | **Partial.** The portfolio uses personal experience and useful interactive learning content. Professional detail is limited where public facts have not been provided. | Owner review for factual completeness; monitor Search Console. |
| Unique titles, snippets and prominent query language | **Pass locally.** `scripts/gen-sitemap.mjs` creates route-specific titles/descriptions; the build validator checked all 216 generated documents for duplicate titles or descriptions. | Review snippet CTR in Search Console over time. |
| Crawlable links | **Pass locally.** Static fallbacks and hubs include HTML anchors to related routes and children. | Verify deployed rendered links and crawl diagnostics. |
| JavaScript processing | **Partial.** Search engines may render JavaScript, and build emits meaningful fallback HTML; React route behavior still requires JavaScript. | URL Inspection live test and rendered HTML review for selected routes. |
| Canonicalization | **Pass locally, live not verified.** Build generator uses only `https://rajamishra.me` and creates self-referencing route canonicals; Vercel permanently redirects the legacy Java guide alias; sitemap URLs use the same origin. | Check live redirect behavior and Google-selected canonical in Search Console. |
| Sitemap | **Pass locally.** Generated at build, UTF-8 XML with absolute canonical URLs; 216 URLs emitted in this build. | Fetch deployed sitemap and inspect Search Console sitemap status. A sitemap is a hint, not an indexing guarantee. |
| robots.txt | **Pass locally.** Allows crawling and lists canonical sitemap. | Fetch deployed `/robots.txt`; robots.txt controls crawling, not indexing. |
| Structured data | **Partial.** Homepage Person JSON-LD names the profile and verified social links; route generator removes profile JSON-LD from other pages. No additional schemas were added. | Validate syntax and page/content correspondence with Rich Results Test and Schema Markup Validator; check Search Console. |
| ProfilePage | **Not used.** Google’s ProfilePage feature is focused on creator profiles in discussions/forums; no eligible use is assumed for this portfolio. | Reconsider only for a separately useful and qualifying profile page. |
| Spam policies | **Pass by implementation intent.** No hidden keyword copy, doorway pages, fake reviews, fabricated metrics, purchased links or automated backlinks were introduced. | Continue editorial review; do not publish thin query variants. |
| Images/accessibility | **Partial.** Project cards have alt text and width/height; a full site-wide alt and keyboard audit has not run. | Browser/axe suite and manual screen-reader/mobile review. |
| Core Web Vitals | **Not verified.** Build byte budgets are not CWV field data or Lighthouse results. | PageSpeed Insights and Search Console CWV reports. Google’s good thresholds: LCP ≤2.5s, INP <200ms, CLS <0.1. |
| Search Console / analytics | **Not verified.** No local integration or export was present and no account was accessed. | Owner verifies domain property and reviews indexing, queries, pages, enhancements, actions, security and CWV. |

## Official references

- [Google Search Essentials](https://developers.google.com/search/docs/essentials)
- [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
- [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- [JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Sitemap guidelines](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Robots.txt guide](https://developers.google.com/search/docs/crawling-indexing/robots/intro)
- [Structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
- [ProfilePage structured data](https://developers.google.com/search/docs/appearance/structured-data/profile-page)
- [Article structured data](https://developers.google.com/search/docs/appearance/structured-data/article)
- [Breadcrumb structured data](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb)
- [Core Web Vitals in Search](https://developers.google.com/search/docs/appearance/core-web-vitals)
- [Google Images SEO](https://developers.google.com/search/docs/appearance/google-images)
- [Search Console Help](https://support.google.com/webmasters/)
- [Rich Results Test](https://search.google.com/test/rich-results)
- [Schema.org](https://schema.org/)

Google says that eligibility and best practices do not guarantee crawling, indexing, or serving in results; structured data also does not guarantee a rich result. The site owner must check live Search Console reports and actual user performance.
