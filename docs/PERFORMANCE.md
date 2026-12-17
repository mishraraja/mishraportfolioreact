# Local performance checks

The 17 December 2026 review compared production builds on the same Windows
machine, starting at commit `e60ba59`. Sizes include static dependencies, and
each file is compressed separately with Node's gzip implementation.

| JavaScript or CSS | Before | After |
| --- | ---: | ---: |
| Initial JavaScript | 176.0 KiB | 174.3 KiB |
| Initial CSS | 21.5 KiB | 20.6 KiB |
| JavaScript for a direct visit to `/learning` | 380.3 KiB | 192.8 KiB |
| All JavaScript across the site | 792.3 KiB | 767.7 KiB |

The learning dashboard reads a compact catalog of IDs, titles and routes.
The reader and command palette share one copy of the GATE curriculum. The
terminal loads on first use and keeps its history after it closes. React is
in a separate cacheable file.

## Earlier standalone walkthrough build

With the gallery and six walkthroughs included, the production budget check
reported 174.9 KiB initial JavaScript, 20.8 KiB initial CSS, 193.4 KiB for
the learning dashboard and 779.4 KiB across all JavaScript (gzip). The current version loads the diagram preview as it approaches the viewport on Java, DSA and GATE hubs. The offline bundle includes
73 files totalling 3.12 MB before compression.

## Browser observations

In 2.3-second Chromium samples at 1366 × 768 with motion enabled, pointer
events were dispatched once per animation frame. The measurements count
specific work performed by the page. They do not estimate real-user frame
rates, network latency or Core Web Vitals.

| Operation during one sample | Before | After |
| --- | ---: | ---: |
| Offscreen Contact layout reads while the introduction was visible | 139 | 0 |
| Orbit position writes after scrolling past the introduction | 276 | 0 |
| Orbit position writes behind a running GATE mock | 276 | 0 |
| Reads of the local GATE progress record during an idle countdown | 2 | 0 |

At 568 × 320 the previous exam layout left only 40 pixels for the scrollable
question. Short screens now scroll the exam vertically. The question can
use its full content height and the timer stays visible. The absolute exam
deadline continues to run even when the page is hidden.

## Repeating the checks

```sh
npm run build
npx playwright install chromium webkit
npm run test:browser -- e2e/performance.spec.js e2e/cosmos.spec.js e2e/gate.spec.js --workers=2
```

The build checks the dashboard's static import graph in addition to initial
and total gzip limits. The browser checks cover pointer events, clock updates,
motion settings, section navigation, scrolling and the short exam viewport.
The fine-pointer check runs only on desktop Chromium. Use browser performance
recordings on target devices to investigate persistent stutter, especially
under CPU throttling or during long study sessions.
