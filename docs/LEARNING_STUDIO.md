# Learning studio and appearance

## Arcade walkthroughs

Java Arcade contains four walkthroughs. DSA covers hashing and GATE CS covers cache timing. Old Studio links redirect to their Arcade. Each lesson starts paused and supports step
selection, component inspection and two alternative endings. Switching
the scenario jumps to the first step where the paths diverge. The quiz
records an answer under `studio:<lesson-id>` in the shared review store.

Play uses timed captions by default. If narration is available, the
player can follow the browser's speech completion events. The player
stops speaking when the stage leaves the viewport, a modal opens or
the tab becomes hidden. The current step restarts when playback resumes.
Reduced motion keeps the diagram visible without moving packets.

## What changed

The reading follow-up moves all utility controls into the sticky header. Chat uses a 34–38px logo; its label appears on hover or keyboard focus. The page no longer has a floating chat card or bottom settings dock over lesson text. Anchor navigation accounts for the header.

All nine simulator chapters now have selectable architecture diagrams. Labeled relationships distinguish forward/dependency connections from dashed return/outcome connections. Ray packets animate without advancing the explanation; a separate control pauses them. System reduced motion, the site motion control, offscreen diagrams and hidden tabs pause the effects. Unreachable trace components are disabled, and their connections do not animate. The diagrams show conceptual relationships rather than measured network packets or JVM internals.

The desktop chapter list becomes a horizontal chapter strip on small screens. Previous/next chapter controls move focus and scroll to the new lesson. Each chapter includes an Observe → Change → Recall guide, a memory cue and an analogy. Manual stepping remains the default; optional walkthrough playback now waits eight seconds per step for reading. Answered questions continue to use the existing spaced-review store, with a Practised indicator in chapter navigation.

Simulator buttons retain full text opacity in their disabled state, using muted readable text and a dashed border instead. This also avoids a contrast failure observed when Linux WebKit evaluated a recently enabled step button. The affected request scenario, enabled-button opacity and accessibility audit passed on all three local browser profiles after this correction.

The homepage now leads with one introduction, selected work and clear learning choices. The primary navigation has fewer items. Skills use grouped text lists. The orbital view, engineering atlas and extra demo/questions open on request. The Java hub follows a four-stage learning path; its games, progress and revision tools are available without competing with the starting action.

Cosmos is the default appearance, with Light, Normal (warm paper), Dark (charcoal), Extra dark, Neon, Rose, Ocean and Forest also available. Explicit choices persist. The opening integrates a technology solar system into the background, without a surrounding card: JVM at the core, with Java, Spring Boot, PostgreSQL, Kafka, AWS and React/Angular around it. There is one prominent ringed body. An accessible selector highlights each technology and explains its role. The name is modest; the scene, hierarchy and paths into the work establish the opening. Falling comets use transform/opacity animation. Comets, orbits and rays stop for hidden tabs, reduced motion and the site pause control; the static technology map remains. The request trace opens separately. These priorities are recorded in [AGENTS.md](../AGENTS.md).

## Scroll performance

The technology background now uses native sticky positioning on a separate
decorative layer. Its document geometry is measured on layout changes only,
instead of rewriting position and size on every scroll frame. Crossing the hero
boundary no longer changes the scene's height or teleports it back into view.
Intersection observation handles the reading fade, and the orbit loop updates
only the selected visible connection. A browser regression checks scrolling in
both directions for size jumps and root-style writes.

The orbit loop also stops when the home introduction leaves the viewport.
Opening an overlay holds a shared scroll lock. Closing an inner dialog keeps
the lock and ambient pause in place until the last overlay closes. The
Contact button starts listening for pointer movement only near the viewport.
See the [performance checks](PERFORMANCE.md) for measurements and regression tests.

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
- Chat and offline-worker suites passed (9 and 4 checks). Strict lint, production build, SEO and gzip budgets passed. Initial JS is approximately 170.8 KiB; initial CSS 19.5 KiB; total JS 567.2 KiB.
- Browser coverage now includes 78 applicable cases across desktop Chromium, 320px mobile Chromium and mobile WebKit, with 9 intentional skips. The full run passed 76 cases; two obsolete assertions assumed the settings dock was still at the bottom. After correcting them for the header layout, the entire affected terminal flow passed on all three profiles. The desktop crawl covered 117 pages without errors. All eight palettes, theme persistence, simulator scenarios, chapter labs, review storage, unobstructed scrolling, keyboard diagram exploration and motion controls passed.
- Publication uses `main` and its connected Vercel production deployment. `/deployment.json` identifies the deployed source revision; `npm run verify:live` checks it against local HEAD along with asset hashes and the simulator route. GitHub workflow results and deployment state are recorded against the published commit.

For a local production run, build and run `npm run test:browser -- --workers=1`. `PORT` selects a free preview port. To run the simulator smoke checks against the deployed site, set `PLAYWRIGHT_BASE_URL=https://rajamishra.me` and run `npm run test:browser -- e2e/studio.spec.js --project=chromium-desktop --workers=1`. That mode uses the supplied host and does not start a local server.

Search Console ownership/indexing data, live Google sign-in, optional Gemini configuration, and public destinations/details for historical projects still depend on real owner accounts or supplied facts. Local learning, the simulator and local chat search work without those services. Cloud progress sync remains a separate backend feature.
