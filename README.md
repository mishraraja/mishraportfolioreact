<h2 align="center">
  Raja Mishra — Portfolio<br/>
  <a href="https://rajamishra.me/" target="_blank">rajamishra.me</a>
</h2>

A React portfolio and learning site with DSA, Java Backend and GATE CS Arcades.

A cosmic portfolio with a persistent technology universe and falling comets.
JVM is the core; Java, Spring Boot, PostgreSQL, Kafka, AWS and React/Angular orbit it.
The opening uses a modest name, an open orbital landscape and a clear path to the work.
Cosmos is the default; eight additional
palettes include light, warm normal, dark, extra dark, neon, rose, ocean and forest.
A guided Java/Spring Boot simulator connects the concepts, with clear reading
surfaces and controls that pause movement without hiding the planetary scenery.

Chat is a compact logo in the header, with its label on hover or keyboard focus.
Utilities share the header so floating controls do not cover the reading area.
Every simulator chapter includes an interactive ray diagram, forward and return
connections, motion controls, a memory cue and a clear route to the next chapter.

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
offline behavior, test commands and options for a later backend. Local files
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
- Canvas, SVG, WebAudio and the GitHub REST API, all hand-wired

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
| `npm run build` | Production build, then writes `sitemap.xml` and `robots.txt` |
| `npm test` | Test suite (watch mode) |
| `npm run test:ci` | Single run, for CI |
| `npm run lint` | Check application, tests and build scripts |
| `npm run check` | Run lint, unit, chat and offline tests, then the production build and SEO/bundle checks |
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

### A calmer layout and a clear starting point

Cosmos is the default on first paint. The appearance picker also offers Light,
Normal (warm paper), Dark (charcoal), Extra dark, Neon, Rose, Ocean and Forest.
Explicit choices persist, including Light. Unchosen defaults fall back to Cosmos.
The JVM core, technology bodies and orbit paths remain visible in every palette
and when motion is paused. Comet trails stop for paused/reduced motion and hidden
tabs. See [design priorities](AGENTS.md) before changing the layout.

The homepage places the technology universe in the background without a card.
An accessible technology selector highlights a body, its orbit and its connection
to JVM, then explains its role. The request trace opens separately below the
learning links. This is a conceptual stack map, not an astronomy lesson.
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
load near the viewport; chess and trophies load when opened. The main background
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

The terminal dispatches predefined app commands; it does not execute operating
system commands. It also provides navigation into both arcades.

### Twelve secrets

A tracked hunt with ranks from Visitor to Completionist. Progress lives in
`localStorage`, the trophy case shows a hint for anything still locked, and the
footer tells every visitor the hunt exists so nobody leaves without knowing.

### Technology universe

The opening background is an orrery with JVM at its core and six technology
bodies on tilted ellipses. Labels remain visible. Select a technology below the
scene to highlight its orbit and connection, and read about its role. One body
has prominent rings. Four staggered comet trails cross the sky; reduced motion,
the site pause control and hidden tabs stop them. The scene is a visual metaphor
for the stack, not a measurement of runtime dependencies or astronomical motion.

### Readable skills and appearance

Technology skills are grouped by responsibility: backend, frontend, data/cloud,
architecture and tools. No hovering over a chart is required to read them.
Appearance uses the shared registry in `src/data/themes.json`; palettes and the
simplified layout are defined in `src/styles/reading.css`. Existing saved theme
IDs remain compatible. The Konami-code retro mode remains an optional Easter egg.

### Sound with no sound files

Every tone — hovers, clicks, the achievement fanfare — is synthesised live with
WebAudio oscillators in `src/lib/sound.js`. Off by default, opt in from the
control dock.

### Other things worth finding

- An optional Spring Boot startup log at `?intro=1`
- A chess studio with random puzzles, difficulty settings, legal moves,
  automatic opponent replies and three attempts per puzzle ([details](docs/CHESS_PUZZLES.md))
- A theme-aware starfield and a gently breathing nebula, with no scroll redraws
- A 30fps stack orbit and a connected engineering atlas
- Spring button feedback and a staggered readable headline
- A live clock in the author's timezone
- A nudge if you stand still too long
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
  streaks, simulator checkpoints, XP and revision. Open `/learning` or choose
  **Profile → View learning progress**.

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

### Account progress setup and verification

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

### Main routes

| Route | Page |
| --- | --- |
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

The GitHub section first uses the live API and falls back to browser cache or the
snapshot in `public/data/github.json`. The snapshot is refreshed by the scheduled
workflow and can be out of date; the page shows an offline state if no data loads.

## Build, Tests and Deployment

Run the commands below to check the current source. Production build results
and gzip budgets are printed by `npm run build`; GitHub Actions shows the latest
CI and browser-check results.

Browser verification and remaining security/deployment work are recorded in
[the 9 December project review](docs/PROJECT_REVIEW_2026_12_09.md),
[the end-to-end audit](docs/END_TO_END_AUDIT.md) and [the project review](docs/PROJECT_REVIEW.md). The old Create React App toolchain
was replaced with Vite and standalone Jest. Run `npm audit` for the current
dependency advisory status; package versions and advisories change over time.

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
auditing and tests separately; failed build steps or exceeded budgets fail CI.

Vercel configuration is in `vercel.json`. When hosting elsewhere, serve the generated
route HTML at extensionless URLs and use `404.html` with HTTP 404 for unknown paths. The configured
site address is linked above; local implementation does not establish which
features are deployed there.

See [SECURITY.md](SECURITY.md) for supported revisions and private reporting.

## Project Structure

```
src/
  components/   nav, footer, control dock, trophy case, command palette
    background/ the cosmic sky: static starfield, nebula, grid
    orbital/    the hero orrery
    easter/     terminal, chess puzzle, idle nudge
    fx/         confetti, achievement toast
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
  context/      global state — theme, sound, the secret hunt
  lib/          api, sound, achievements, console egg
  data/         personal content + the orbital system's bodies
  hooks/        reduced motion, scroll spy, konami, magnetic, scramble, idle
  styles/       design tokens, themes, global base
scripts/        GitHub fetch + sitemap generation
```

## Editing Content

All personal content — bio, skills, experience, projects, social links, and the
resume access request — lives in `src/data/`. Update those files; the UI and the API console both
pick up the change. The sitemap generator also uses DSA and Java learning data
to create page-specific metadata and static fallback content for crawlers.

## Accessibility

Everything decorative gets out of the way. `prefers-reduced-motion` disables the
entry motion, the starfield, orbital motion, confetti and the boot log. Native system
cursors remain visible across themes and respect operating-system pointer settings. The hero
headline carries its complete text for screen readers while words enter visually.
Focus states are never removed, every overlay is a labelled dialog, and the
keyboard shortcuts ignore keystrokes aimed at inputs.
