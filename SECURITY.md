# Security Policy

Security fixes target the current `main` branch. Older snapshots are not maintained.

## Reporting a vulnerability

Email [contact@rajamishra.me](mailto:contact@rajamishra.me) with the
affected route or file, reproduction steps, and potential impact. Do not include
credentials or other people's personal data. Please report sensitive issues
privately before opening a public issue. Response times are not guaranteed.

## Deployment boundaries

Guests use a separate local progress store. With Firebase configured, Google
sign-in selects a cache scoped to the user's UID. Cloud Firestore synchronises
seven progress documents under `users/{uid}/learning/{kind}`. Deploy
[`firestore.rules`](firestore.rules) to enforce ownership, document structure
and collection size limits. The client also validates nested progress records.
Scores and streaks are self-reported study data.

Sign-out switches to guest progress. Cached account data may remain on the
device, so use separate browser profiles on shared computers. Backup files
contain learning activity and saved answers. Treat imports as untrusted and
keep exports private. The API console and Java labs run in the browser.

Gemini credentials belong only in server environment variables. AI replies are
disabled by default. The chat endpoint's in-memory throttling is per function
instance and does not provide a global quota. See [chat setup](docs/CHAT_SETUP.md).

Run `npm audit` when updating dependencies. Build and test tooling advisories
must be reviewed separately from code shipped to visitors; a passing build is
not evidence that the dependency tree is free of vulnerabilities.
