# Learning studio and appearance — 9 December 2026

## What changed

The homepage now leads with one introduction, selected work and clear learning choices. The primary navigation has fewer items. Skills use grouped text lists. The orbital view, engineering atlas and extra demo/questions open on request. The Java hub follows a four-stage learning path; its games, progress and revision tools are available without competing with the starting action.

The eight appearance choices are Light (default), Normal (warm paper), Dark (charcoal), Extra dark, Neon, Rose, Ocean and Forest. Five palettes have light surfaces. Theme choices persist; first paint and the public manifest use a light default. The background is a plain reading surface, with a restrained grid available in Neon. The appearance panel previews each palette's foreground/accent and surface.

## Simulator

Open `/java/simulator`, or link to `/java/simulator?chapter=request`.

| Chapter ID | What you can explore |
| --- | --- |
| `runtime` | Source, bytecode, launch, stack frames, heap references, aliasing and collection eligibility |
| `startup` | Configuration, application context, repository/service/controller beans, constructor injection and readiness; remove a required dependency to stop startup |
| `request` | Authentication, validation, service transaction, repository writes, flush, commit, rollback and response; change credentials, quantity, duplicate reference and transaction boundary |
| `collections` | Existing interactive HashMap lab, with links to equality and object design |
| `concurrency` | Existing thread race lab, with links to thread states, pools and deadlocks |
| `database` | Existing N+1 lab, plus SQL joins and isolation exercises |
| `resilience` | Existing circuit-breaker lab and microservice concepts |
| `testing` | Existing mock/spy lab and testing concepts |
| `delivery` | Existing Git graph lab, plus team delivery and sprint exercises |

The three guided models show a path diagram, a current-step explanation, vocabulary, state and optional illustrative code. Previous/next, direct node exploration, restart and explicit playback are supported. Motion preferences disable automatic playback. Changing a setting restarts the example. Changing chapters clears playback and the prior question state.

Simulator answers use the existing spaced-review records. Links return to the correct chapter, including after backup restoration. Embedded lab missions use the established Java progress records and XP rules. No separate account or new persistence service was introduced.

## Model boundaries

The simulator runs in JavaScript. It does not compile Java, start a JVM, host Spring Boot or connect to a database. The runtime view represents logical areas rather than exact physical allocation. Startup ordering is an illustrative dependency sequence, not a universal container guarantee.

The request example assumes a servlet-based Spring MVC/JPA application with configured security, validation and exception handlers. It explicitly flushes repository writes. With a service transaction, related writes share one boundary; without it, the example repository write methods commit separately. SQL counts describe this example only. Concurrency, isolation, mappings and production configuration can change actual behavior.

Primary references are linked in the simulator: the [JVM specification](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html), [Spring container overview](https://docs.spring.io/spring-framework/reference/core/beans/basics.html), [transaction rollback rules](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html), and [Spring MVC responses](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/responseentity.html).

## Implementation map

- `src/java/simulator/model.mjs`: deterministic runtime, startup and request models.
- `src/java/simulator/lessons.js`: learning path, checks and related exercises.
- `src/java/simulator/Simulator.js`: accessible chapter navigation, controls, narration, state, labs and reviews.
- `src/java/pages/JavaHub.js`: beginner entry point and concept path.
- `src/data/themes.json`, `src/styles/reading.css`, `index.html`: appearance registry, palettes, layout and first paint.
- Sitemap and chat-index generators include the simulator. The build now emits 117 sitemap routes and indexes 196 public chat sources.

## Verification and publication

- Maintenance commit `3a9d991` was pushed to `main`; Vercel reported production ready for that exact revision. `npm run verify:live` confirmed `rajamishra.me` matched its asset bytes and commit before this redesign began.
- Current unit checks: 401 tests across 16 suites, including rollback/partial-write, authentication, validation, bean-readiness, reference and backup-link regressions.
- Chat and offline-worker suites passed (9 and 4 checks). Strict lint, production build, SEO and gzip budgets passed. Initial JS is approximately 170.8 KiB; initial CSS 19.1 KiB; total JS 562.5 KiB.
- Final production browser suite: 72 passed, 9 intentional skips, zero failures, across desktop Chromium, 320px mobile Chromium and mobile WebKit. The desktop crawl covered 117 pages and 445 distinct links without errors. All eight palettes, theme persistence, the retro Easter egg, simulator scenarios, chapter labs, review storage and motion preferences passed.
- Publication uses `main` and its connected Vercel production deployment. `/deployment.json` identifies the deployed source revision; `npm run verify:live` checks it against local HEAD along with asset hashes and the simulator route. GitHub workflow results and deployment state are recorded against the published commit.

For a local production run, build and run `npm run test:browser -- --workers=1`. `PORT` selects a free preview port. To run the simulator smoke checks against the deployed site, set `PLAYWRIGHT_BASE_URL=https://rajamishra.me` and run `npm run test:browser -- e2e/studio.spec.js --project=chromium-desktop --workers=1`. That mode uses the supplied host and does not start a local server.

Search Console ownership/indexing data, live Google sign-in, optional Gemini configuration, and public destinations/details for historical projects still depend on real owner accounts or supplied facts. Local learning, the simulator and local chat search work without those services. Cloud progress sync remains a separate backend feature.
