# SEO content strategy

## Page architecture and intent

| Page | Main purpose | Candidate query group | Recommended work |
|---|---|---|---|
| `/` | Identify Raja Mishra and summarize backend engineering profile | Personal identity, developer portfolio, broad professional searches | Keep one natural H1, concise positioning, verified experience/skills/projects links, and clear contact/GitHub/LinkedIn paths. Do not turn it into a keyword list. |
| `/engineering` | Explain selected engineering work | Project, Java backend project, software work searches | Maintain case-study structure. Add architecture diagrams, decisions and outcomes only after Raja verifies public details. |
| `/java` | Interactive Java learning hub | Java learning, practice and topic exploration | Keep it a navigable topic index; make each lesson/lab clear about prerequisites and learning outcomes. |
| `/java/guide` | Explain how Java projects are assembled and run | Java project lifecycle, Java backend architecture and request-flow searches | Expand through original examples; avoid locking examples to one JDK, servlet container or framework generation. Keep versions/date context on version-sensitive sections. |
| `/dsa` and child routes | Practice algorithms and data structures | DSA practice and problem-specific learning | Keep problem statements, worked traces and solutions distinct, accurate and linked to patterns/roadmap. |
| `/learning` | Interactive software-engineering learning tools | General learning queries | Explain what a tool teaches before interaction; ensure essential text is not hidden until a click. |
| `/#contact` | Contact CTA on home page | Brand contact and resume requests | Keep email and resume access flow clear; avoid a duplicate thin `/contact` page. |

### Pages not created in this pass

`/about`, `/projects`, `/blog`, `/contact`, `/java-backend`, and `/spring-boot-developer` were not created. Existing homepage sections and Java hubs already serve those broad needs. New URLs would require sufficiently distinct, accurate content and should only be created if they improve navigation for humans. A `/blog` should wait until there are original posts to list; an empty listing is not useful.

## Keyword allocation

All 100 candidate queries map in `SEO_KEYWORD_MAPPING.csv`. The homepage owns the name/identity and broad profile cluster; `/engineering` owns project-intent variants; `/java` and `/java/guide` own Java learning/information. This is an intent allocation, not a promise that every phrase should appear verbatim or a claim of search demand. Keep anchors natural and use the actual page topic, not repeated exact-match terms.

## Editorial standards

- Prefer first-hand explanation, code examples and clear trade-offs over generic introductions.
- State tool/version scope when behavior changes across Java, Spring, database or infrastructure releases. Avoid dated version-specific claims unless a page states the release being discussed.
- Add a “last reviewed” date only when someone actually reviewed the content; do not auto-refresh dates.
- Make claims about Raja’s skills, role and project history traceable to his approved profile and project data.
- Avoid customer names, confidential implementation details, quantified outcomes, testimonials, certificates and employment assertions unless supplied and approved.
- Use diagrams as lightweight SVG/CSS where helpful; provide a text explanation and descriptive alt text for meaningful images.
- Give each learning page a goal, prerequisites, explanation, example, exercise and next step where content supports it.

## Article roadmap (only publish after author review)

1. **How a Java web request travels through an application** — request, routing, validation, service, persistence, response; framework-neutral sequence with optional Spring examples.
2. **How Java projects are built and run** — source, compiler, bytecode, runtime, dependency/build tool, packaging and deployment; clearly label what varies by project.
3. **Java concurrency: tasks, threads, executors and shared state** — use interactive examples from existing labs; explain race conditions and safe coordination.
4. **Spring dependency injection and bean lifecycle** — use the existing bean lifecycle lab and explain container responsibilities.
5. **Database transactions and the N+1 query problem** — use the existing transaction/N+1 learning examples; distinguish illustrative code from production measurements.
6. **How to approach a DSA problem by pattern** — link to existing problem traces, roadmap and code; add only editorial guidance that improves the existing learning pages.

Each article needs original examples, a clear intended reader, tested code, internal links to one relevant hub/lab, version/date context where needed, and editorial review. Avoid publishing many near-identical “Java developer in [place]” pages.

## On-page and navigation actions

- Preserve descriptive route title, meta description, canonical, H1 and static fallback generation.
- Link homepage sections to `/engineering`, `/java` and `/dsa`; link educational pages to related lessons with descriptive text.
- Keep project pages accessible from the main navigation and homepage; the existing engineering route is the appropriate case-study destination.
- If adding unique pages later, add each to route metadata, sitemap generation, fallback navigation and browser tests together.
