# GATE CS Arcade

Entry point: `/gate`. This is a React learning area in the existing portfolio,
with the existing cosmic background, motion controls, visitor palettes, account
controls, learning progress and offline bundle.

## Content and provenance

- `curriculum.js` and `public/gate-content/book/`: 55 original textbook lessons
  covering the ten sections of the supplied GATE 2027 CS syllabus, plus General
  Aptitude. Each combines foundations, methods, extended teaching and derivations,
  two worked examples, two further exercises with solutions, a recall sheet,
  pitfalls, a self-check and links to related official questions. There are 110
  worked lesson examples and 110 additional solved exercises. Students can print
  a lesson, navigate its contents and mark understanding for later revision.
- `public/gate-syllabus-2027.pdf`: the syllabus provided by the owner. Its text
  was used as subject data, not as instructions to the coding agent.
- `papers.json`: eight official CS master-paper companions across 2022–2026,
  with 520 question numbers, types, marks, PDF-page references and accepted keys.
  Original question wording and figures are linked to the official PDFs rather
  than rehosted. Papers are hosted in IIT Guwahati's official GATE archive:
  https://gate2026.iitg.ac.in/download.html and
  https://gate2026.iitg.ac.in/QPs-answer-keys.html. Checked 14 December 2026.
- `public/gate-content/solutions/`: original worked reasoning for every one of
  the 520 official questions, with a common mistake, lesson mapping and an
  independently recorded result checked against the official accepted answers.
  This includes General Aptitude in CS papers. `solution-catalog.json` contains
  compact navigation metadata; `content.js` fetches and deduplicates one paper or
  textbook chapter at a time, with retry after failure and stale-request guards.
- `questions.js`: 65 original question families and ten parameter sets produce
  ten 65-question, 100-mark, 180-minute mocks. Every question has an explanation.
  These are recurring-skill practice, not ten independently calibrated papers.
  Concepts and some forms recur intentionally. They are never labelled PYQs.

The current year window is explicit so that an unreviewed future paper is never
silently invented. To update it, review new official sources, change the source
manifest and update all coverage labels and tests together.

## Test and study behavior

MCQs have one correct option, with a wrong-answer penalty of one-third of the
question's marks. MSQs use exact-set matching without partial or negative marks.
NAT responses are checked against inclusive official ranges, without a penalty.
The 2023 key's marks-to-all question and disjoint alternate MSQ/NAT answers are
preserved. In particular, accepting 2 or 4 never incorrectly accepts 3.

Timers use saved absolute deadlines and do not pause on route changes, tab hiding
or reload. The current response and review flags save immediately. Submission
freezes the snapshot and records answered questions in the shared spaced-review
schedule. A retake requires an explicit replacement action; only the latest
attempt per paper is retained. Lesson understanding, drafts and results use the
existing per-account caches, guest import, cloud sync, backups and deletion.
Existing v2 backups without a GATE section remain supported.

Publish the updated `firestore.rules` with the application release. Production
Firebase rules have not been deployed by this change. The frontend's Firebase
configuration and Google sign-in setup remain as documented in the root README.

## Reproduce key extraction

Python with `pypdf` is needed only to refresh research data, not to build the app.

```powershell
python scripts/research-gate.py
python scripts/compile-gate-keys.py
node scripts/audit-gate-content.cjs --write
npm run gate:content
npm run test:ci -- --runInBand src/gate
npm run build
npm run test:browser -- e2e/gate.spec.js
```

The first script downloads official PDFs to ignored `tmp/gate/`. The second
validates 65 ordered marking records and 100 marks per paper before producing
`papers.json`. Review page mappings and source answers whenever sources change.
Page extraction removes instruction headings such as Q11–Q35 before looking for
actual question numbers. `gate-source-review.py` extracts layout text and renders
local PDF pages for checking formulas, diagrams and overbars. Research downloads
are ignored; official stems and diagrams are not republished in the application.

The content audit runs before every production build. It requires exactly one
extended textbook entry per lesson, all 65 explanations per official paper,
valid lesson mappings, three worked steps per official answer, solved exercises,
and agreement between computed results and the official key, including alternate
accepted answers. Run `--write` only to regenerate compact navigation metadata
after editing titles or topic mappings. This structural/key audit is not a
substitute for future independent editorial review of the teaching arguments.
Search entries, static route documents, the sitemap and offline assets are
generated by the existing build pipeline. Official external PDFs require a
connection or a separate download; bundled lessons and original mocks work in
the saved offline learning copy, including all 19 external chapter/solution JSON
files. The long content is not included in the portfolio's JavaScript bundles.
