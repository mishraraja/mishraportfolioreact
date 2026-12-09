<h2 align="center">
  Raja Mishra — Portfolio<br/>
  <a href="https://rajamishra.me/" target="_blank">rajamishra.me</a>
</h2>

A React portfolio and interview-learning site with separate DSA and Java
Backend Arcades.

The design uses a solar-system view for the stack and a star chart for skills.
The site also has a REST API simulator, an interactive terminal, hidden
interactions, and scheduled GitHub activity updates with a saved fallback.

## Project Overview

This README describes the source in this repository. Check the GitHub Actions
history and the live site separately for deployment and external-service status.

| Area | What's here |
| --- | --- |
| Portfolio (`/`) | Profile, experience, selected projects, skills, API simulator, GitHub activity and contact links |
| DSA Arcade (`/dsa`) | Animated interview problems, Java/Python solutions, quizzes, pattern practice, a study roadmap and browser-saved progress |
| Backend Arcade (`/java`) | Java and backend topic worlds, concept cards, interactive labs, quizzes, games, a revision sheet and a Java project guide |
| Learning tools (`/learning`) | Revision based on quiz answers, validated progress export/import, optional offline downloads and Google sign-in integration |
| Technical case study (`/engineering`) | Architecture, implementation choices and limitations of this repository |
| Site chat | Lazy-loaded local search of public content; optional Gemini replies through a Vercel function, with source links and local fallback |
| Runtime | React frontend; learning API demo and Java labs are simulations; optional site-chat endpoint calls Gemini from a Vercel function |
| Persistence | Browser storage and manual JSON backups; optional Firebase Google authentication, no account-linked progress or cloud sync |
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

No UI kit, no chart library, no confetti package, no 3D engine, and not a single
audio file. The starfield is hand-rolled canvas, the solar system is SVG driven
by an orbit loop, and every sound is synthesised at runtime.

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

### An orbital identity with an optional cyberpunk atmosphere

Observatory is the light default, including the first paint. Themes are chosen
through one dedicated appearance button; deliberate choices are remembered.
Older automatically saved Nebula defaults migrate to Observatory. Cyberpunk
remains an optional mint, magenta and ultraviolet atmosphere.

The hero pairs a large typographic masthead with an integrated, open systems scene:
explore the stack as an orbit or trace a simulated request through four stages.
The request animation plays only when requested, supports direct stage selection,
and advances manually under reduced motion. A vector contour field connects
the composition, and the About section contains an interactive engineering atlas.
Selected work uses alternating editorial stories with architecture diagrams,
sliding filters and animated expandable details. Learning headers and chapters
follow the same open layout rather than repeating framed cards.
The terminal has correctly spelled ASCII branding, suggested commands, keyboard
focus containment and colours inherited from every theme. Its red close,
yellow minimize and green expand buttons work; minimizing preserves the session.
Restore it from the small shell bar. Other overlays share the same red close
control, without displaying inactive minimize or expand buttons. Desktop window
dots use compact Mac-style spacing and reveal symbols on hover or keyboard focus.

The interface draws on [Watermelon UI](https://ui.watermelon.sh/animated-components/category/tabs)
for component patterns, the existing [Motion](https://motion.dev/) dependency
for transitions, and [Haikei](https://haikei.app/) for layered SVG inspiration.
The continuous composition and exploration-led direction also draw on
[Lusion](https://lusion.co/) and [Bruno Simon](https://bruno-simon.com/), adapted
to this backend portfolio's content and lightweight SVG implementation.
The components and artwork are implemented locally in plain CSS and React;
there is no added UI runtime, Tailwind migration, animation package or media download.
See [design and delivery notes](docs/DESIGN_UPGRADE.md) for the implementation map.

The portfolio now opens immediately. Use `?intro=1` for the original boot-log
Easter egg. API and GitHub sections load near the viewport, and chess and
trophies load when opened. A persistent motion control pauses ambient effects;
the orbital loop also stops offscreen and in hidden tabs and caps ambient updates
at 30fps. Operating-system reduced-motion preferences take precedence. The
starfield has no continuous drawing loop or scroll-velocity effects.

After `npm run build`, use `npm run verify:live` to compare the deployed manifest
and initial asset bytes with your local build. `/deployment.json` records the
source commit when supplied by Vercel or GitHub Actions. The canonical domain,
robots file and generated sitemap use `https://rajamishra.me`.

### Homepage shortcuts, demo and coding questions

The hero offers selected work and the API console, alongside the interactive
systems panel. The main navigation provides direct section and arcade links.
Below the hero, an interactive lab follows a simulated request through API,
service, database and response stages. A rotating set of three Java/DSA questions
offers explanations and links into the existing arcades. The opening question
changes with the day of the month; visitors can cycle through all three.

The lab loads as a separate chunk when its section approaches the viewport, with
an explicit load button as a fallback. Request playback pauses offscreen or in
hidden tabs; reduced-motion visitors advance manually. Sounds use the existing
opt-in sound setting. No new packages, external APIs or media downloads are
needed for these additions.

Project cards retain their existing destinations and add a native expandable
"Project details" section using the existing problem, contribution and delivered
functionality descriptions. No performance or business metrics are invented.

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

### The stack as a solar system

The hero is an orrery. A star labelled JVM sits at the centre and five bodies
orbit it on tilted ellipses — Java closest, AWS furthest out, each with a period
that follows its distance the way a real system does. Bodies scale with depth so
they pass visibly in front of and behind the star. Hover or focus one for detail,
drag the background to spin the whole system, scrub the slider to change time.

### Skills as a star chart

Nineteen technologies in five constellations, each star hand-placed by its
group and jittered by a seed of its own name, so the chart is identical on every
visit. Hover a star to read what that technology is actually used for.

### Themes and retro mode

Nebula, Supernova, Deep Field, Solar, Observatory and Cyberpunk each swap one set of tokens,
so every component — including the starfield canvas and the orrery — repaints
automatically. The Konami code boots **retro mode**: a 1983 CRT with phosphor
green, scanlines, flicker and a vignette.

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
- **Progress** (XP, levels, streaks, reviews) lives in `localStorage` — no
  account, no server.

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
Spring service or Git process. Progress is stored separately from DSA progress
under `rm.java.progress.v1`; DSA uses `rm.dsa.progress.v1`. Clearing browser
storage removes saved progress, and progress does not sync across devices.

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
