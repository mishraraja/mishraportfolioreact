<h2 align="center">
  Raja Mishra — Portfolio<br/>
  <a href="https://rajamishra.me/" target="_blank">rajamishra.me</a>
</h2>

Raja Mishra’s Java backend portfolio includes [interactive walkthroughs](#interactive-walkthroughs), [DSA Arcade](https://rajamishra.me/dsa),
[Java Arcade](https://rajamishra.me/java), [GATE CS course](https://rajamishra.me/gate)
and [shared learning dashboard](https://rajamishra.me/learning).
The opening scene places the JVM at the centre of six orbiting technologies.
Visitors can choose System, Light or Dark, pause ambient motion, and adjust reading preferences.

## Project Overview

This README describes the source in this repository. Check the GitHub Actions
history and the live site separately for deployment and external-service status.

| Area | What's here |
| --- | --- |
| Portfolio (`/`) | Profile, experience, selected projects, skills, API simulator, GitHub activity and contact links |
| DSA Arcade (`/dsa`) | Animated interview problems, Java/Python solutions, quizzes, pattern practice, a study roadmap and browser-saved progress |
| Backend Arcade (`/java`) | Beginner learning path, ten topic worlds, sixteen labs, quizzes, games, revision and a Java project guide |
| GATE CS Arcade (`/gate`) | 55 textbook lessons, 110 worked examples, 110 additional solved exercises, all 520 explanations for official 2022–2026 CS papers, ten timed practice mocks and saved revision; [content and verification guide](src/gate/README.md) |
| Guided simulator (`/java/simulator`) | Nine chapters: Java runtime, Spring startup, requests/transactions, collections, concurrency, JPA queries, service failures, testing and Git |
| Learning tools (`/learning`) | Revision based on quiz answers, validated progress export/import, optional offline downloads and Google sign-in integration |
| Technical case study (`/engineering`) | Architecture, implementation choices and limitations of this repository |
| Site chat | Lazy-loaded local search of public content; optional Gemini replies through a Vercel function, with source links and local fallback |
| Runtime | React frontend; learning API demo and Java labs are simulations; optional site-chat endpoint calls Gemini from a Vercel function |
| Persistence | Account-scoped Cloud Firestore progress, offline retry queue, Google sign-in, and versioned JSON backups; separate guest progress |
| Delivery | Production build, sitemap, versioned offline assets, gzip budgets, Vercel configuration and GitHub Actions checks |

The frontend works without a paid backend. Google sign-in stays unavailable
until a Firebase project is configured. See
[free hosting and authentication setup](docs/FREE_HOSTING.md) for activation,
offline behavior and test commands. Local files
describe implementation status, not proof that GitHub or the live deployment
contains the same version.

The chat works without an API key. To enable optional AI replies, follow
[the chatbot setup guide](docs/CHAT_SETUP.md). The Gemini key belongs only in
Vercel's server environment, never in React variables. AI is off by default.

## Built With

- React and React Router
- Vite for development and production builds; Jest for unit tests
- Framer Motion for choreography
- react-icons
- Plain CSS with design tokens (`src/styles/tokens.css`) — no CSS framework
- Firebase Authentication for optional Google sign-in
- Playwright and axe-core for production-browser checks
- Canvas, SVG, Web Audio and the GitHub REST API

## Getting Started

Use a Node.js version supported by the `engines` field in `package.json`, with
npm. The repository includes `package-lock.json`.

```bash
npm ci
npm start
```

Open [http://localhost:3000](http://localhost:3000).

On Windows PowerShell, use `npm.cmd` if execution policy blocks `npm.ps1`.
Append `?skipIntro=1` to skip the startup animation during development.

| Command | What it does |
| --- | --- |
| `npm start` | Dev server |
| `npm run build` | Audit course content, regenerate indexes, build route HTML, validate SEO, prepare the offline release and check size limits |
| `npm test` | Test suite (watch mode) |
| `npm run test:ci` | Single run, for CI |
| `npm run lint` | Check application, tests and build scripts |
| `npm run check` | Run lint, unit, chat and offline tests, then the production build and SEO/bundle checks |
| `npm run gate:content` | Check textbook coverage, official keys and solution records |
| `npm run chat:index` | Refresh chat passages and the compact progress catalog |
| `npm run search:index` | Refresh supplemental search entries |
| `npm run test:seo` | Validate sitemap HTML, metadata, fallback links and referenced assets in an existing build |
| `npm run test:browser -- --workers=1` | Run the production browser suite (build and installed Playwright browsers required) |
| `npm run data:refresh` | Pull fresh GitHub stats into `public/data/github.json` |
| `npm run sitemap` | Regenerate sitemap and robots files in an existing `build/` directory |

No environment variables are required to start the app. Optional script settings:

| Variable | Used by | Default / purpose |
| --- | --- | --- |
| `GH_USERNAME` | GitHub refresh script | `mishraraja` |
| `GITHUB_TOKEN` | GitHub refresh script | Optional authentication for GitHub requests; keep it out of frontend code |
| `STRICT` | GitHub refresh script | Set to `1` to exit with failure if refreshing fails |
| `LIVE_SITE_URL` | Optional live verification target | `https://rajamishra.me` |

## What Makes It Different

### Scroll through the portfolio

Scroll to follow the technology stack, career timeline, chess position and
project walkthroughs. Scrolling back replays each step. Select a planet or its
label to read about the technology. The palette menu includes text size,
spacing, contrast, reading font, extra cues and focus settings.
Pausing motion keeps the solar system visible. Visitors who prefer reduced
motion can read the steps without the pinned animations.
See [design priorities](AGENTS.md) for the layout guidelines.

The visual research reviewed [Shane Mielke's portfolio](https://www.shanemielke.com/)
and [Tobias van Schneider's redesign rationale](https://vanschneider.com/blog/introducing-the-new-hovs-website/):
one strong visual identity, an intentional hierarchy and a personal point of view.
Their layouts and assets are not copied.
Navigation uses fewer top-level links.
Skills are grouped into readable lists; the engineering atlas and extra questions
remain available in disclosures.
The Java landing page follows a numbered learning path instead of opening with
progress counters, games and ten competing choices.

### A guided Java and Spring Boot simulator

Open `/java/simulator`. The first three chapters explain the JVM execution model,
Spring startup, and an order request through security, controller, service,
repository, SQL and response boundaries. Change credentials, quantity, a duplicate
reference or the outer service transaction. Replay to compare validation failures,
successful commits, rollbacks and partial writes.

Each step has plain-language narration, a term definition, state values and
optional illustrative code. Playback is explicit; reduced-motion and paused-motion
visitors advance manually. Later chapters integrate the existing HashMap, thread
race, N+1, circuit-breaker, mock/spy and Git labs. Their missions update existing
Java progress. Simulator answers enter the revision list, and backups preserve
the correct chapter link.

These are browser teaching models, not a Java compiler or a running Spring
server. Assumptions and primary references are available inside the simulator.
See [learning studio notes](docs/LEARNING_STUDIO.md) for scope and verification.

### Optional exploration and established tools

The technology universe stays visible in the opening; the request-flow
demonstration opens from the homepage disclosure.
The About section has an optional engineering atlas. The terminal, chess, project
details, API console and GitHub activity remain available. API and GitHub sections
load near the viewport. The terminal, chess and trophies load on first use. The main background
uses a plain reading surface; Neon can show a restrained grid.

After `npm run build`, use `npm run verify:live` to compare the deployed manifest,
asset bytes, sitemap and representative routes with the local build.
`/deployment.json` records the source commit when supplied by the host.

### An API simulator you can interact with

The `#api` section is a Spring-Boot-shaped service running entirely in the
browser. Seven endpoints — `/api/v1/health`, `/profile`, `/skills`,
`/projects`, `/experience`, `POST /hire` and a deliberately `403` `/secrets` —
return the real content of this site, with status codes, response headers and
simulated latency. It is defined in `src/lib/api.js`; the console renders it
with its own dependency-free JSON highlighter.

These paths are handled by JavaScript functions, not HTTP server routes.
`POST /hire` produces a simulated response and an email link; it does not send
or store a hiring request. Contact uses email and social links.

### An in-browser terminal

Press <kbd>`</kbd> anywhere. Commands include `whoami`, `skills`, `projects`,
`experience`, `contact`, `resume`, `theme`, `chess`, `secrets`, `retro`,
`coffee`, `hire` and a `sudo` that refuses politely. History with arrow keys,
tab completion, the lot.

The terminal runs predefined site commands and can navigate to Java and DSA pages. On smaller screens, open it through the mobile menu. Minimising preserves history.

### Twelve secrets

A tracked hunt with ranks from Visitor to Completionist. Progress lives in
`localStorage`, the trophy case shows a hint for anything still locked, and the
footer tells every visitor the hunt exists so nobody leaves without knowing.

### Technology universe

The opening background is an orrery with JVM at its core and six technology
bodies on tilted ellipses. Select a technology below the scene to highlight its
orbit and read about its role. Labels fade as reading content reaches the scene.
Orbit updates stop when the introduction leaves the viewport. Opening a modal,
pausing motion, using reduced motion or hiding the tab stops the orbits, rays and
comets while keeping the technology map in place.

### Readable skills and appearance

Technology skills are grouped by responsibility: backend, frontend, data/cloud,
architecture and tools. No hovering over a chart is required to read them.
Appearance uses the shared registry in `src/data/themes.json` and component styles
in `src/styles/appearance.css`. Older selections migrate to a matching light or dark design. The Konami-code retro mode remains an optional Easter egg.

### Sound

Every tone — hovers, clicks, the achievement fanfare — is synthesised live with
WebAudio oscillators in `src/lib/sound.js`. Off by default, opt in from the
control dock.

### Other things worth finding

- A chess studio with random puzzles, difficulty settings, legal moves,
  automatic opponent replies and three attempts per puzzle ([details](docs/CHESS_PUZZLES.md))
- A theme-aware starfield and an interactive engineering atlas
- A home page hint after 50 seconds of inactivity
- ASCII art and callable functions in the DevTools console
- A Whitelabel Error Page parody on 404

### Keyboard

| Key | Action |
| --- | --- |
| <kbd>`</kbd> | Terminal |
| <kbd>⌘/Ctrl</kbd> + <kbd>K</kbd> | Command palette |
| <kbd>T</kbd> | Next theme |
| <kbd>?</kbd> | Trophy case |
| Konami code | Retro CRT mode |
| Type `chess` / `hire` | You will find out |

## AWS for Java developers

Choose AWS in Java Arcade or open `/java/aws`. The course uses a simulated
Spring Boot order service and requires no credentials. Each diagram supports
component selection, playback, optional narration, a failure switch and a
review question. Java snippets illustrate individual methods and assume the
surrounding application supplies the clients and dependencies.

| Lesson | Experiment |
| --- | --- |
| `/java/aws` | Take an EC2 target out of rotation using ALB health checks |
| `/java/aws/storage` | Remove permission to read a private S3 receipt |
| `/java/aws/database` | Follow an RDS failover and a new JDBC connection |
| `/java/aws/queue` | Compare SQS visibility and worker duration, then trace a duplicate |

Lessons live in `src/java/aws/lessons.json`. Run `npm run build` and
`npm run test:browser -- e2e/aws.spec.js` to verify the production pages.

## Interactive walkthroughs

Each Java chapter includes a prediction followed by a second scenario.
DSA problems share one challenge per pattern and show the last recorded
value when a trace variable changes. These practice checks are ungraded.
Edit `src/java/experiments.json` and `src/dsa/challenges.json` to update them.

GATE worked examples show the entire solution by default. Choose
**Solve step by step** to practise recall. Printing always includes all
steps. Cache, pipeline, virtual memory and IPv4 lessons also include
adjustable examples in `src/gate/Derivation.js`.

Open Java Arcade, DSA or GATE CS. Each hub includes a diagram. Select a diagram component to
jump to its first step, or use Play for a timed walkthrough. Switch the
scenario to compare the first point of divergence, then answer a question
to add the lesson to the shared revision schedule.

| Lesson | Compare |
| --- | --- |
| `/java/visual/agent` | An authorized order lookup and an access denial |
| `/java/visual/retrieval` | Policy answers with and without usable evidence |
| `/java/visual/checkout` | Spring transaction commit and rollback |
| `/java/visual/events` | Kafka redelivery and duplicate processing |
| `/dsa/visual/pairs` | Hash table lookups for a target sum |
| `/gate/visual/cache` | GATE CS cache access times |

These are scripted simulations. The captions work without an API key.
Press Play to hear Mary, an Indian English voice generated with
[Indic Parler-TTS](https://huggingface.co/ai4bharat/indic-parler-tts).
Her short explanations run at about 152 words per minute at 1×. The full
step descriptions stay visible. Turn off **Narrate on play** to use captions
only. Audio loads on demand and falls back to captions if unavailable.

The Studio and AWS player share `public/narration/mary/`. Each MP3 covers
one step. Use the lesson ID, path (`steps`, `normal` or `alternate`) and
one-based position within that path, for example `agent-steps-1.mp3`.
Update the matching recording and transcript in `transcripts.json` when
changing the lesson or reordering steps.

To add a lesson, extend `src/studio/scenes.json` with five nodes,
shared steps, both endings and a quiz. Map the icons in `Diagram.js`. Keep
lesson IDs stable for saved reviews. Run `npm run build` to regenerate the
search sources, offline assets and route metadata, then
`npm run test:browser -- e2e/systems.spec.js`.

## DSA Arcade

`/dsa` is a free practice space for the 75 interview problems product companies
keep asking (the "Blind 75"), built so learning them feels like playing.

- **Every problem is animated.** A tracer runs the real algorithm and records
  each moment worth seeing; the player lets you play, pause, scrub, step
  backwards and run it on your own input. Arrays, grids, trees, tries, linked
  lists, graphs, heaps, intervals and bits each have their own view.
- **Predict mode** pauses before key decisions and asks what happens next.
- **Each problem** has a story that makes the trick memorable, the one-line
  insight, Java and Python solutions, complexity, and a mastery question.
- **More practice:** a pattern playbook with templates, a Pattern Radar
  recognition game, a study roadmap with spaced reviews, a Big-O lab and an
  interview playbook.
- **Progress** includes account-based saves, unfinished work, daily practice
  streaks, simulator checkpoints, XP and revision. Open the header bell to
  resume your last lesson, check reminders and view progress while scrolling.
  The dashboard remains available at `/learning`.

The arcade is lazy-loaded, so the portfolio's first load doesn't pay for it.
Problem content lives in `src/dsa/data/problems/`; the test suite runs every
example through its animation and checks the answer, so a broken tracer fails CI.

## Backend Arcade

`/java` does the same for the rest of a Java backend interview: Core Java, OOP
and design patterns, collections, multithreading, Spring Boot, microservices,
SQL/JPA/Hibernate, testing, Git and Agile.

- **Ten worlds of concept cards.** Every card has three tabs: the idea in plain
  words (an analogy, no jargon), how it really works with a code sample, and
  the one line to say in the interview plus the follow-up that trips people up.
- **Sixteen labs** where you cause the bug yourself: schedule two threads until
  `count++` loses an update, deadlock two transfers, force a HashMap collision
  and resize, watch a thread pool reject a task, trip a circuit breaker, catch
  dirty and phantom reads, count N+1 queries, stub a spy the wrong way, and
  merge/rebase/reset on a live commit graph. Each lab has missions.
- **A boss fight per world** — five interview questions, one mistake allowed.
- **Games:** This or That (rapid-fire trade-offs) and Guess the Output (Java
  snippets with a twist, every answer traced by hand).
- **A revision sheet** with every one-liner and trap, searchable and printable.

Content lives in `src/java/data/topics/` (one file per world) and labs in
`src/java/labs/`. The tests check every card, quiz and puzzle for valid answers,
verify the HashMap lab's hashing matches Java's `String.hashCode`, render every
lab, and play through the key missions.

The labs simulate backend concepts in React; they do not start a JVM, database,
Spring service or Git process. Signed-in progress is scoped by the verified
account UID and synchronized with Cloud Firestore. Guest progress remains
separate. The learning dashboard can import previous guest progress into an
account and export/import both the original backup format and the expanded
version containing guide lessons, simulator checkpoints and activity.

## GATE CS Arcade

Start at `/gate/learn` for the 2027 syllabus, then use subject practice or the
timed exam room. The eight CS paper companions cover 2022–2026. They link to the
official question PDFs and answer keys. Original walkthroughs for all 520
questions are available in the app. The ten original mocks vary 65 question
families. Each paper has 65 questions, 100 marks and a 180-minute deadline.

Read the instructions and select the acknowledgement to start. **Save & Next**
commits a response. **Mark for Review & Next** saves and flags it. Moving via the
palette discards unsaved edits. The clock continues after leaving or closing the
tab. Returning after expiry submits the saved answers. Review a result before
replacing it with a retake. See the [course maintenance guide](src/gate/README.md).

## Account progress setup and verification

Create the `(default)` Cloud Firestore database in Standard edition, production
mode, in the existing Firebase project. Publish [`firestore.rules`](firestore.rules)
in that database's Rules tab. The existing four public Firebase environment
variables are sufficient; no service-account key belongs in the frontend.

Each account has seven private documents at `users/{uid}/learning/{kind}`:
`dsa`, `java`, `reviews`, `guide`, `simulator`, `activity`, and `gate`. Writes are debounced,
merged in transactions, and retried after reconnecting. Sign-out restores the
separate guest view. Google sessions persist until explicit sign-out.

A daily streak counts completing a guide lesson or lab goal, finishing a DSA
walkthrough, or answering a practice question. Navigation and login do not count.
Days use the account's initial IANA timezone; multiple activities count once.
These are personal study statistics, not trusted leaderboard or reward scores.

The following commands use a demo project and never access production accounts:

```powershell
npx --yes --package firebase-tools@15.39.0 firebase emulators:exec --only firestore --project demo-learning-progress "node --test scripts/progress-rules.test.mjs"
npx --yes --package firebase-tools@15.39.0 firebase emulators:exec --only firestore,auth --project demo-learning-progress "node scripts/progress-integration.mjs"
```

The first verifies ownership and schema rules. The second runs the real Firebase
SDK through browser actions, database writes, a new-browser restore, daily streak
rendering, and account switching. Emulator wiring is development-only and removed
from production builds. Java 21 or later is required by the pinned emulator CLI.

## Main routes

| Route | Page |
| --- | --- |
| `/` | Portfolio, projects, experience and contact |
| `/learning` | Progress, suggested reviews, account, backup and offline tools |
| `/engineering` | Technical case study |
| `/gate/learn/:lessonId` | Textbook chapter, solved exercises and self-check |
| `/gate/practice` | Untimed subject practice |
| `/gate/papers/:paperId` | Official paper companion, with links such as `#q65` |
| `/gate/mocks` | Ten timed practice sets |
| `/gate/test/:paperId` | Instructions, exam, saved result and review |
| `/gate/progress` | Chapter map, saved attempts and mistakes |
| `/java/interview` | Interview questions and answers |
| `/dsa/:slug` | Individual problem and animation player |
| `/dsa/learn/patterns` | Pattern templates and related problems |
| `/dsa/learn/roadmap` | Eight-week plan and reviews |
| `/dsa/learn/big-o` | Complexity lab |
| `/dsa/learn/interview` | Interview playbook |
| `/dsa/radar` | Pattern recognition game |
| `/java/:worldId` | Topic cards and boss quiz |
| `/java/guide` | Interactive guide to how Java projects work |
| `/java/simulator` | Guided simulator; optional `?chapter=request` (or another chapter ID) deep link |
| `/java/labs` | All labs |
| `/java/lab/:labId` | Individual lab |
| `/java/play/this-or-that` | Trade-off game |
| `/java/play/guess-output` | Output prediction game |
| `/java/revise` | Searchable, printable revision sheet |

## Automation

Workflow triggers and checks are defined in `.github/workflows`; the latest run
status is in GitHub Actions.

| Workflow | Trigger | What it does |
| --- | --- | --- |
| `ci.yml` | push, PR | Audits, lints, tests and builds on supported Node versions, reports bundle size |
| `refresh-data.yml` | daily at 02:30 UTC | Pulls GitHub stats and commits the snapshot if it changed |
| `lighthouse.yml` | PR, manual | Enforced mobile performance and accessibility scores |
| `browser.yml` | push, PR, manual | Production-browser tests on desktop Chromium, 320px mobile Chromium and mobile WebKit |
| `dependabot.yml` | weekly | Grouped dependency updates |

The GitHub section displays a recent session cache or the daily snapshot in
`public/data/github.json` while it checks for live updates. The page shows an
offline state when all sources are unavailable.

## Build, Tests and Deployment

Production follows `main` on GitHub. Push the tested commit to that branch
before promoting a deployment. The scheduled GitHub activity refresh updates
`public/data/github.json` on `main` and can trigger another Vercel build.
After a release, compare the source commit in
[deployment metadata](https://rajamishra.me/deployment.json) with the branch tip.


Run the commands below to check the current source. Production build results
and gzip budgets are printed by `npm run build`; GitHub Actions shows the latest
CI and browser-check results.

Run the local checks from a clean install. Playwright starts the production
preview on port 4173 and closes it after the suite. Set `PORT` to change that
port, or `PLAYWRIGHT_BASE_URL` to target an existing server.

```sh
npm run check
npm audit --audit-level=moderate
npx playwright install chromium webkit
npm run test:browser -- --workers=3
```

The [earlier project review](docs/PROJECT_REVIEW_2026_12_09.md) and
[end-to-end audit](docs/END_TO_END_AUDIT.md) record past checks. Use current
command output for release decisions.

`npm run test:ci -- --runInBand` runs the existing Jest/React Testing Library
suite once. It covers app rendering, all DSA example traces and input round
trips, animation frames, arcade navigation, Java content integrity, lab rendering
and selected interactive missions, backup validation and review scheduling.
`npm run test:offline` checks offline routing, failed installations and cache
cleanup. `npm run test:browser` requires installed Playwright browsers and checks
the app routes, imports and offline navigation against a production build.
Browser and live OAuth results must be reported separately from unit tests;
configuration of those checks alone does not establish they have passed.

`npm run build` writes the static app to `build/`, generates the sitemap and
offline asset manifest, and enforces gzip bundle budgets. CI runs lint, dependency
auditing and tests separately. The gzip limits are 185 KiB for initial JavaScript,
25 KiB for initial CSS, 210 KiB for the learning dashboard including its static
imports, and 800 KiB for all JavaScript. The dashboard uses a generated list of
titles and IDs so it can show next steps without loading entire courses.
See [performance checks](docs/PERFORMANCE.md) for before-and-after measurements
and the motion and interaction tests.

Vercel configuration is in `vercel.json`. When hosting elsewhere, serve the generated
route HTML at extensionless URLs and use `404.html` with HTTP 404 for unknown paths. The configured
site address is linked above; local implementation does not establish which
features are deployed there.

See [SECURITY.md](SECURITY.md) for supported revisions and private reporting.

## Project Structure

```
src/
  components/   nav, footer, control dock, trophy case, command palette
    background/ starfield, nebula, technology orbits and comets
    orbital/    request flow and engineering atlas
    easter/     terminal, chess puzzle, quiet reading achievement
    fx/         confetti
    ui/         buttons, headings, reveal primitives
  sections/     Hero, About, Experience, Projects, Arcade teaser, Skills,
                ApiConsole, GithubActivity, Contact, NotFound
  dsa/          the DSA Arcade (lazy-loaded)
    engine/     tracer recorder, input parsing, step player, data-structure views
    data/       75 problems, patterns, worlds, roadmap
    pages/      hub, problem page, patterns, radar, roadmap, Big-O, interview
  java/         the Backend Arcade (lazy-loaded)
    data/       worlds, concept cards + bosses per topic, games content
    labs/       Interactive labs and their registry
    pages/      hub, world, lab, This or That, Guess the Output, revision sheet
  gate/         textbook, past papers, practice questions and timed exams
  learning/     account sync, backups, offline mode and progress dashboard
  java-guide/   Java project guide
  chat/         shared bottom-right help button, chat UI and local source search
  search/       command palette search index
  context/      global state — theme, sound, the secret hunt
  lib/          api, sound, achievements, console egg
  data/         personal content + the orbital system's bodies
  hooks/        reduced motion, scroll spy, konami, magnetic, scramble, idle
  styles/       design tokens, themes, global base
public/gate-content/  textbook expansions and worked paper solutions
scripts/        content generators, checks, production preview and integration tests
api/            optional chat endpoint
e2e/            Playwright and axe tests
```

## Editing Content

All personal content — bio, skills, experience, projects, social links, and the
resume access request — lives in `src/data/`. The UI and API simulator use these
files. After a curriculum edit, run `npm run chat:index` and `npm run search:index`
before testing. Commit regenerated indexes and `src/learning/catalog.json` with
the edit. A catalog test checks the IDs, titles and course order.

## Accessibility

Drag horizontally to rotate the solar system or focus its slider with Tab.
The slider supports arrow keys. Vertical scrolling remains available on touch screens.

After building, run `npm run test:accessibility` for automated axe checks on the sitemap.
Pass paths after `--` to limit the scan and set AUDIT_WIDTH to test another viewport.
The scan covers initial page states and WCAG A and AA rules through 2.2. Manually
verify keyboard operation, zoom, screen readers, media alternatives and dynamic states.

Reduced motion and the pause control keep the static JVM, orbit paths and
technology bodies visible. Section links respect the visitor's motion setting.
The browser suite checks keyboard focus, contrast, motion controls, mobile
layouts, a short landscape exam viewport and offline learning. Live account
access and assistive technology testing require separate verification.

## System design playground

Open /java/system-design from Java Arcade or search for System design. Each control models one new second of independent reads. The calculation lives in src/java/design/model.js. Six narrated scenarios share their wording with guide.json. Dragging changes the layout. The Redis and Kafka checkboxes change the request path.

## Study tools

Start at /learning to choose a track and time budget. The plan uses saved
progress and due reviews. Each tool also has a direct route.

- /learning/code runs Main.java in a Web Worker using @live-codes/java-wasm.
  The first run downloads the runtime. The browser supports a subset of Java.
  npm run build prepares the assets and license notices. Keep the runtime
  version path in sync with the worker when upgrading.
- /learning/tutor offers five narrated topics in English, Hindi and Hinglish.
  Audio needs a connection on first use. Lesson search works without a model.
  Generative answers require a supported browser and an optional local model.
- /learning/assessment records practice results for later review.
- /learning/interview offers timed prompts and self-assessment. Only scores
  and review metadata are saved. Answer drafts last for the current session.
- /learning/analytics summarizes recorded practice and GATE subject results.

## Production checks

Run npm run monitor to probe the public site, or set LIVE_SITE_URL to a staged deployment. GitHub Actions runs Production health twice an hour on the default branch. Failed runs are visible in Actions. Configure GitHub notification preferences to receive alerts.

Filter Vercel function logs for client-error to find browser reports. The client sends only a fixed event category and broad site area, once per category per page load. The platform can retain standard request metadata. The reporting endpoint limits logs per warm instance. Treat client reports as unverified signals.
