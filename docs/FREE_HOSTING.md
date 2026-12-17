# Free hosting and Google sign-in

This version runs as a static React app on Vercel. Revision scheduling, JSON
backups and offline lessons do not need a database or a paid backend. Google
sign-in is implemented but stays unavailable until you configure your project.

Site chat also works locally without an account or paid service. Its optional
Gemini replies use a Vercel function; see [chat setup](CHAT_SETUP.md). Firebase
Google sign-in and the Gemini API key are separate configurations.

## Enable Google sign-in

1. Create a project in the [Firebase console](https://console.firebase.google.com/)
   using the no-cost **Spark** plan. Register a Web app in Project settings.
   Analytics is not required for this integration.
2. Under Authentication, enable the Google provider and select a support email.
3. Under Authentication settings, add `rajamishra.me` to Authorized
   domains. Add `www.rajamishra.me` and `rajamishra.vercel.app` if signing in from those hosts. For development, explicitly
   add `localhost`; do not assume new projects include it. Authorize only preview
   domains you actually use.
4. Copy `.env.example` to `.env.local` and fill in the four values from the Web
   app's Firebase configuration: `apiKey`, `authDomain`, `projectId`, `appId`.
   Keep the supplied Firebase auth domain (normally `PROJECT.firebaseapp.com`)
   until completing the branded-domain setup below.
5. Add the same `REACT_APP_FIREBASE_*` values to Vercel's project environment
   variables. Redeploy: Vite reads the four allowed values at build time. Restart the local
   development server after changing `.env.local`.
6. Select **Sign in** at the right end of the shared header to open Google directly. After login, select **Profile** to view the Google account photo, name, email and membership date, or sign out. The same account controls are also available on `/learning`. Test a successful login,
   cancelling the popup, sign-out and account deletion. Test on a phone too.

These four Firebase web configuration values are public client configuration.
Never put a Google client secret, service-account private key or Admin SDK
credential in a `REACT_APP_*` variable. This integration does not require one.
Firebase handles the Google OAuth provider setup; there is no custom password
form. First Google sign-in creates the Firebase authentication account.

The SDK loads asynchronously when configured, allowing the header to restore the account label and stay in sync with the learning page. Authentication uses
local persistence and requests no Gmail, Drive or Calendar access. Signed-in
learning progress now belongs to the account and syncs through Cloud Firestore.
Guest progress is separate. Deleting the portfolio account requires fresh Google
authentication, removes its six progress documents and clears its device cache;
it does not delete the Google account. JSON backups support both old and new
progress formats.

Create the project's `(default)` Cloud Firestore database in Standard edition,
production mode, then publish the repository's `firestore.rules`. These rules
restrict learning documents to their authenticated owner. The existing public
Firebase configuration is reused; no server credential is needed. See the
[account-progress setup and emulator tests](../README.md#account-progress-setup-and-verification).

See [Firebase's Google sign-in guide](https://firebase.google.com/docs/auth/web/google-signin)
and [pricing plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans).
Keep Spark selected and check the console's current limits before enabling other
services. No paid Firebase service is needed for the features in this release.

## Branded sign-in domain on Vercel

The production project is `rajamishraportfolio`. `vercel.json` proxies only
`/__/auth/*` to that project's Firebase helper endpoints, preserving query
parameters and POST requests. The auth iframe permits framing by this site's
own origin; the rest of the portfolio continues to prohibit framing. Auth
responses are not cached or indexed. The offline worker does not intercept them.

Activate the branded domain in this order:

1. Deploy the rewrite and confirm `/__/auth/iframe.js` and
   `/__/auth/handler.js` serve JavaScript through `https://rajamishra.me`.
2. In Google Cloud Console, select `rajamishraportfolio`, then Google Auth
   Platform → Clients. Open the Web client used by the Firebase Google provider.
   Add `https://rajamishra.me/__/auth/handler` to **Authorized redirect URIs**.
   Keep the existing Firebase URI. Do not create an unrelated OAuth client.
3. Confirm `rajamishra.me` is in Firebase Authentication → Settings → Authorized
   domains. Add any other portfolio host that will actually initiate sign-in.
4. Change the production Vercel variable `REACT_APP_FIREBASE_AUTH_DOMAIN` to
   `rajamishra.me` (hostname only) and redeploy. Leave the project ID, app ID and
   API key unchanged. Preview/development can retain the default Firebase domain.
5. Test the Google popup, successful sign-in, restored profile and sign-out. If
   Google reports `redirect_uri_mismatch`, correct the URI on the same OAuth
   client before retrying. To roll back, restore the old auth-domain variable and
   redeploy.

For the Google consent screen, use Google Auth Platform → Branding: app name
`Raja Mishra Portfolio`, the portfolio logo, homepage `https://rajamishra.me`,
and authorized domain `rajamishra.me`. Use an available account address for the
support-email selector. Only enter privacy/terms URLs after publishing those
pages. External production branding may require Google's verification before
the name/logo appear to everyone. This changes the visible sign-in branding;
Firebase remains the authentication provider and is still identifiable in
browser developer tools. No client secret is needed for this change.

See [Firebase's reverse-proxy setup](https://firebase.google.com/docs/auth/web/redirect-best-practices#option_3_proxy_auth_requests_to_firebaseappcom)
and [Google's branding settings](https://support.google.com/cloud/answer/15549049).

## Backend options for a later phase

Checked against provider documentation on 15 October 2026. Free plans have
resource limits; they are not a promise of unlimited or permanently free hosting.

| Option | Suitable use | Limit to plan around |
| --- | --- | --- |
| Vercel static hosting | This portfolio and browser-based arcades | Stay within Hobby eligibility and usage limits; the app has no server-side progress API |
| Firebase Spark Authentication | Google login in this implementation | Requires provider/domain configuration; authentication alone does not store progress |
| Render Free web service | A later small API or containerized Spring Boot demo | Sleeps after 15 minutes idle; startup can take about a minute; local files are temporary |

[Render's free plan](https://render.com/docs/free) can host a demonstration backend.
Its free PostgreSQL database expires after 30 days, so it is not a lasting free
database choice for user progress. A Spring Boot deployment also needs memory
testing against the selected instance's limits. No Render service was created
as part of this change.

The current progress sync uses Cloud Firestore rules to scope reads and writes
by `request.auth.uid`, not a supplied email. Device caches and pending changes
are also separated by UID. Transactions merge unrelated edits made on other
devices; queued changes retry on reconnect. Streaks and XP are personal study
statistics and must not be used for trusted rewards or competitive rankings.

## Offline behavior

`npm run build` generates `/offline-assets.js` and `/offline-info.json`. Visitors
opt in from `/learning`. The worker saves the app HTML, favicon, JS, CSS, GATE syllabus and course JSON as one
release. It excludes source maps, auth responses, API calls and external media.
Cache installation must finish before the release can activate. The update
button allows a waiting release to activate; activation removes older app caches.
An active worker may also check for updates during later visits.

Offline routes include `/studio`, `/learning`, `/engineering`, `/dsa`, `/java` and `/gate`.
The GATE textbook, mock exams and solutions are included. Official paper PDFs,
other external links, Google login and live GitHub calls require connectivity. Browser eviction
can remove downloads, and private browsing can restrict storage. The removal
button clears only this app's offline caches and worker, preserving progress.

For local production checks:

```sh
npm run build
node scripts/serve-build.mjs
```

Open `http://127.0.0.1:4173/learning`. Offline downloads are intentionally disabled
in the Vite development server to avoid caching development assets.

## Checks before deployment

```sh
npm run test:ci -- --runInBand
npm run build
npx playwright install chromium webkit
npm run test:browser
```

The production build limits initial JavaScript to 185 KiB, initial CSS to 25 KiB,
the learning dashboard and its static JavaScript dependencies to 210 KiB, and
all JavaScript to 800 KiB after gzip. CI browser tests cover desktop Chromium, a 320px mobile
viewport and mobile WebKit, including accessibility checks on the new pages.
Offline network simulation runs in Chromium. Lighthouse now fails its workflow
for a mobile performance score below 0.80 or accessibility below 0.90.

These workflow definitions are not evidence that a run has passed. Make the
relevant checks required in GitHub branch protection if merges must wait for
them. A Vercel deployment is not automatically blocked by a separate failed
GitHub workflow. Live Google OAuth needs the configured project and must be
verified separately from mocked tests.
