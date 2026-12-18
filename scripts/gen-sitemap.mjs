#!/usr/bin/env node
/**
 * Writes sitemap.xml into the build output after every production build,
 * so search engines always see the current page list without anyone
 * maintaining the file by hand. Arcade problem pages are read straight from
 * the problem data, so a new problem shows up here automatically.
 */

import { writeFile, access, mkdir, readdir, readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "@babel/parser";
import { CANONICAL_SITE_URL } from "./site-config.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BUILD = resolve(__dirname, "../build");
const PROBLEMS = resolve(__dirname, "../src/dsa/data/problems");
const JAVA = resolve(__dirname, "../src/java");
// Keep sitemap URLs on the bare-domain origin that serves the canonical pages.
// A stale Vercel SITE_URL override previously emitted www URLs that redirected.
const SITE = CANONICAL_SITE_URL;

function readLiteral(node) {
  if (!node) return undefined;
  if (["StringLiteral", "NumericLiteral", "BooleanLiteral"].includes(node.type)) return node.value;
  if (node.type === "NullLiteral") return null;
  if (node.type === "TemplateLiteral" && !node.expressions.length) return node.quasis[0].value.cooked;
  if (node.type === "ArrayExpression") return node.elements.map(readLiteral);
  if (node.type === "ObjectExpression") {
    return Object.fromEntries(node.properties
      .filter((property) => property.type === "ObjectProperty" && !property.computed)
      .map((property) => [property.key.name || property.key.value, readLiteral(property.value)]));
  }
  return undefined;
}

async function exportedData(file) {
  const source = await readFile(file, "utf8");
  const ast = parse(source, { sourceType: "module" });
  return Object.fromEntries(ast.program.body
    .filter((item) => item.type === "ExportNamedDeclaration" && item.declaration?.type === "VariableDeclaration")
    .flatMap((item) => item.declaration.declarations.map((declaration) => [declaration.id.name, readLiteral(declaration.init)])));
}

const ROUTES = [
  { path: "/java/interview", priority: "0.8", changefreq: "monthly", label: "Java & Spring Boot interview questions", description: "Study Java and Spring Boot interview questions in learning order with plain-language explanations, concise answers, practical examples and saved progress." },
  ...JSON.parse(await readFile(resolve(__dirname, "../src/studio/scenes.json"), "utf8")).map(scene => ({
    path: "/" + scene.area + "/visual/" + scene.id, priority: "0.7", changefreq: "monthly", label: scene.title, description: scene.summary
  })),
  ...JSON.parse(await readFile(resolve(__dirname, "../src/learning/study/tools.json"), "utf8")).map(tool => ({
    path: "/learning/" + tool.slug, label: tool.title, description: tool.description, priority: "0.8", changefreq: "monthly"
  })),
  { path: "/learning", priority: "0.7", changefreq: "monthly" },
  { path: "/engineering", priority: "0.7", changefreq: "monthly" },
  { path: "/java/system-design", priority: "0.8", changefreq: "monthly", label: "System Design Playground", description: "Simulate a Spring Boot service under load. Change caching, replicas and network delay to explore outages, database capacity and Kafka backlogs." },
  { path: "/java/guide", priority: "0.8", changefreq: "monthly" },
  ...JSON.parse(await readFile(resolve(JAVA, "aws/lessons.json"), "utf8")).map(item => ({
    path:item.href, label:"AWS simulator · "+item.title, description:item.summary, priority:"0.7", changefreq:"monthly"
  })),
  { path: "/java/simulator", priority: "0.8", changefreq: "monthly", label: "Java & Spring Boot Simulator", description: "Understand Java runtime, Spring startup, HTTP requests and transactions with step-by-step simulations and focused backend labs." },
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/dsa", priority: "0.9", changefreq: "weekly" },
  { path: "/dsa/learn/patterns", priority: "0.8", changefreq: "monthly" },
  { path: "/dsa/learn/roadmap", priority: "0.8", changefreq: "monthly" },
  { path: "/dsa/learn/big-o", priority: "0.7", changefreq: "monthly" },
  { path: "/dsa/learn/interview", priority: "0.7", changefreq: "monthly" },
  { path: "/dsa/radar", priority: "0.7", changefreq: "monthly" },
  { path: "/java", priority: "0.9", changefreq: "weekly" },
  { path: "/java/labs", priority: "0.8", changefreq: "monthly" },
  { path: "/java/revise", priority: "0.8", changefreq: "monthly" },
  { path: "/java/play/this-or-that", priority: "0.7", changefreq: "monthly" },
  { path: "/java/play/guess-output", priority: "0.7", changefreq: "monthly" },
];

/** Backend Arcade worlds and labs, read from their data files (top-level `id:` entries only). */
async function javaRoutes() {
  try {
    const worldData = await exportedData(resolve(JAVA, "data/worlds.js"));
    const labs = await readFile(resolve(JAVA, "labs/index.js"), "utf8");
    const ids = (source) => [...source.matchAll(/^ {4}id: "([^"]+)"/gm)].map((m) => m[1]);
    const worldTopics = await Promise.all((worldData.WORLDS || []).map(async (world) => {
      const data = await exportedData(resolve(JAVA, "data/topics", world.id + ".js"));
      return [world.id, { world, concepts: data.concepts || [] }];
    }));
    const neighboringPaths = (items, index, pathFor) => {
      if (items.length < 2) return [];
      return [...new Set([
        pathFor(items[(index + items.length - 1) % items.length]),
        pathFor(items[(index + 1) % items.length]),
      ])];
    };
    const labIds = ids(labs);
    const labPath = (id) => "/java/lab/" + id;
    return [
      ...worldTopics.map(([id, content], index) => ({
        path: "/java/" + id,
        label: content.world.name,
        relatedPaths: neighboringPaths(worldTopics, index, ([worldId]) => "/java/" + worldId),
        priority: "0.7",
        changefreq: "monthly",
        description: `${content.world.name}: ${content.world.blurb}`.slice(0, 155),
        fallbackHtml: javaWorldFallback(content.world, content.concepts),
      })),
      ...labIds.map((id, index) => ({
        path: labPath(id),
        relatedPaths: neighboringPaths(labIds, index, labPath),
        priority: "0.6",
        changefreq: "monthly",
      })),
    ];
  } catch (error) {
    throw new Error("Could not read Java routes", { cause: error });
  }
}

async function problemRoutes() {
  try {
    const files = (await readdir(PROBLEMS)).filter((f) => f.endsWith(".js"));
    const problems = [];
    for (const file of files) {
      const data = await exportedData(resolve(PROBLEMS, file));
      for (const value of Object.values(data)) {
        if (Array.isArray(value)) problems.push(...value.filter((problem) => problem && problem.slug && problem.title));
      }
    }
    const ordered = problems.sort((a, b) => a.slug.localeCompare(b.slug));
    const byPattern = new Map();
    const byWorld = new Map();
    ordered.forEach((problem) => {
      const group = byPattern.get(problem.pattern) || [];
      group.push(problem);
      byPattern.set(problem.pattern, group);
      const world = byWorld.get(problem.world) || [];
      world.push(problem);
      byWorld.set(problem.world, world);
    });
    return ordered.map((problem) => {
      const patternGroup = byPattern.get(problem.pattern) || [];
      const worldGroup = byWorld.get(problem.world) || [];
      const group = patternGroup.length > 1 ? patternGroup : worldGroup.length > 1 ? worldGroup : ordered;
      const patternIndex = group.indexOf(problem);
      const related = [group[(patternIndex + group.length - 1) % group.length], group[(patternIndex + 1) % group.length]];
      return {
        path: "/dsa/" + problem.slug,
        label: problem.title,
        relatedPaths: [...new Set(related.map((item) => "/dsa/" + item.slug))],
        priority: "0.6",
        changefreq: "monthly",
        description: `${problem.title}: ${problem.statement}`.slice(0, 155),
        fallbackHtml: problemFallback(problem),
      };
    });
  } catch (error) {
    throw new Error("Could not read DSA routes", { cause: error });
  }
}

async function gateRoutes() {
  const { LESSONS } = await exportedData(resolve(__dirname, "../src/gate/curriculum.js"));
  const papers = JSON.parse(await readFile(resolve(__dirname, "../src/gate/papers.json"), "utf8"));
  const hubs = [
    ["/gate", "GATE CS Arcade", "Study the GATE 2027 CS syllabus with worked lessons, five years of official paper companions, and ten timed original practice mocks."],
    ["/gate/learn", "GATE CS study book", "Read syllabus-mapped GATE Computer Science lessons with clear definitions, worked examples, methods, self-checks and saved understanding."],
    ["/gate/practice", "GATE CS topic practice", "Practise original GATE CS question families by subject and parameter set, check detailed explanations and schedule revision of missed concepts."],
    ["/gate/papers", "GATE CS official papers 2022–2026", "Explore eight official GATE CS master papers from 2022 through 2026, answer keys, timed answer sheets and worked explanations for all 520 questions."],
    ["/gate/mocks", "Ten GATE CS mock tests", "Take ten full-length parameter-based GATE CS practice mocks with MCQ, MSQ and numerical questions, a three-hour timer and detailed answer review."],
    ["/gate/progress", "GATE CS learning progress", "Review your GATE CS lessons, saved mock test results, official paper attempts and mistake notebook to choose focused revision and practice."],
  ].map(([path,label,description])=>({path,label,description}));
  const book=new Map();
  for(const chapter of new Set(LESSONS.map(l=>l.chapter)))for(const row of JSON.parse(await readFile(resolve(__dirname,`../public/gate-content/book/${chapter}.json`),"utf8")))book.set(row[0],row);
  const extended=l=>{const row=book.get(l.id);return row[2].map(([title,body])=>`<section><h2>${escapeHtml(title)}</h2><p>${escapeHtml(body)}</p></section>`).join("")+`<h2>${escapeHtml(row[3])}</h2><ol>${row[4].map(x=>`<li>${escapeHtml(x)}</li>`).join("")}</ol><h2>Exercises with solutions</h2>${row[5].map(([q,a])=>`<h3>${escapeHtml(q)}</h3><p>${escapeHtml(a)}</p>`).join("")}`;};
  const lessons = LESSONS.map(l=>({path:"/gate/learn/"+l.id,label:l.title+" · GATE CS",description:l.title+": "+l.concepts[0],fallbackHtml:`<main><h1>${escapeHtml(l.title)}</h1>${l.concepts.map(p=>`<p>${escapeHtml(p)}</p>`).join("")}<h2>Method</h2><ol>${l.method.map(p=>`<li>${escapeHtml(p)}</li>`).join("")}</ol><h2>Worked example</h2><p>${escapeHtml(l.example.question)}</p><ol>${l.example.steps.map(p=>`<li>${escapeHtml(p)}</li>`).join("")}</ol>${extended(l)}</main>`}));
  const official = papers.flatMap(p=>[{path:"/gate/papers/"+p.id,label:p.title+" study companion",description:`${p.title}: open the official master paper and answer key, read original explanations for all 65 questions, and practise with a scored 65-question answer sheet.`},{path:"/gate/test/"+p.id,label:p.title+" timed answer sheet",description:`Attempt ${p.title} with a timed answer sheet, review flags and official-key scoring. Read question text and figures in the linked original master paper.`}]);
  const mocks = Array.from({length:10},(_,i)=>({path:`/gate/test/mock-${i+1}`,label:`GATE CS Mock ${String(i+1).padStart(2,"0")}`,description:`GATE CS original practice mock ${i+1}: take parameter set ${i+1} with 65 questions, 100 marks, a 180-minute clock and a scored review of every response.`}));
  const all=[...hubs,...lessons,...official,...mocks].map(r=>({...r,changefreq:"monthly",priority:"0.7",relatedPaths:["/gate","/gate/learn","/gate/papers","/gate/mocks"]}));
  all[0].fallbackHtml=linkListFallback(all[0].label,all[0].description,hubs.slice(1));
  all[1].fallbackHtml=linkListFallback(all[1].label,all[1].description,lessons);
  return all;
}

function problemFallback(problem) {
  const complexity = problem.complexity || {};
  const example = problem.examples?.[0];
  const parts = [
    `<main><h1>${escapeHtml(problem.title)}</h1>`,
    `<p>${escapeHtml(problem.statement || "")}</p>`,
    problem.story && `<section><h2>A way to picture it</h2><p>${escapeHtml(problem.story)}</p></section>`,
    problem.insight && `<section><h2>How to approach it</h2><p>${escapeHtml(problem.insight)}</p></section>`,
    example && `<section><h2>Example</h2><p>Input: <code>${escapeHtml(JSON.stringify(example.input))}</code>. Output: <code>${escapeHtml(JSON.stringify(example.output))}</code>.</p></section>`,
    (complexity.time || complexity.space) && `<p>Complexity: ${escapeHtml(complexity.time || "")}${complexity.space ? ` time and ${escapeHtml(complexity.space)} space` : ""}. ${escapeHtml(complexity.why || "")}</p>`,
    `<p>This page includes an animated walkthrough, Java and Python solutions, and a question to check your understanding.</p></main>`,
  ];
  return parts.filter(Boolean).join("");
}

function linkListFallback(title, description, links) {
  return `<main><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p><nav aria-label="Explore topics"><h2>Explore topics</h2><ul>${links
    .map((route) => `<li><a href="${escapeHtml(route.path)}">${escapeHtml(route.label)}</a></li>`)
    .join("")}</ul></nav></main>`;
}

function fallbackNavigation(path, routes) {
  const byPath = new Map(routes.map((route) => [route.path, route]));
  const wanted = new Set(["/", "/dsa", "/java", "/gate", "/java/guide", "/learning", "/engineering"]);
  (byPath.get(path)?.relatedPaths || []).forEach((item) => wanted.add(item));
  routes.filter(route => route.path.startsWith(path + "/visual/")).forEach(route => wanted.add(route.path));
  if (path === "/dsa") {
    routes.filter((route) => route.path.startsWith("/dsa/")).forEach((route) => wanted.add(route.path));
  } else if (path === "/java") {
    routes.filter((route) => route.path.startsWith("/java/")).forEach((route) => wanted.add(route.path));
  } else if (path.startsWith("/dsa/")) {
    ["/dsa/learn/patterns", "/dsa/learn/roadmap", "/dsa/learn/big-o", "/dsa/learn/interview"].forEach((item) => wanted.add(item));
  } else if (path.startsWith("/java/")) {
    ["/java/labs", "/java/revise", "/java/play/this-or-that", "/java/play/guess-output"].forEach((item) => wanted.add(item));
  }

  const links = [...wanted]
    .filter((item) => item !== path && byPath.has(item))
    .map((item) => byPath.get(item));
  if (!links.length) return "";
  return `<nav aria-label="Explore related pages"><h2>Explore related pages</h2><ul>${links
    .map((route) => `<li><a href="${escapeHtml(route.path)}">${escapeHtml(route.label || pageLabel(route.path))}</a></li>`)
    .join("")}</ul></nav>`;
}

function fallbackWithLinks(path, fallback, routes) {
  if (path === "/dsa" || path === "/java") return fallback;
  const links = fallbackNavigation(path, routes);
  return links ? fallback.replace("</main>", `${links}</main>`) : fallback;
}

function fitDescription(value, path) {
  let description = String(value || "").replace(/\s+/g, " ").trim();
  const suffix = path.startsWith("/dsa/")
    ? " Learn the approach with an example, an interactive walkthrough, and Java and Python solutions."
    : path.startsWith("/java/")
      ? " Review key ideas with examples, code, interview questions, and hands-on exercises."
      : " Find a clear introduction, practical examples, and links to related learning pages.";
  if (description.length < 120) description += suffix;
  if (description.length < 120) description += " Read the explanation and continue to related topics and practice.";
  if (description.length > 155) {
    description = description.slice(0, 152).replace(/\s+\S*$/, "").replace(/[,:;–—-]+$/, "") + "…";
  }
  return description;
}

function javaWorldFallback(world, concepts) {
  const parts = [
    `<main><h1>${escapeHtml(world.name)}</h1>`,
    `<p>${escapeHtml(world.tagline)} ${escapeHtml(world.blurb)}</p>`,
    `<section><h2>Topics in this section</h2>`,
    ...concepts.slice(0, 6).map((concept) => {
      const explanation = concept.simple || concept.points?.[0] || concept.say || "";
      return `<article><h3>${escapeHtml(concept.title)}</h3><p>${escapeHtml(explanation)}</p></article>`;
    }),
    `</section><p>Each topic pairs a plain-language explanation with code, interview questions, and related practice where available.</p></main>`,
  ];
  return parts.join("");
}

function pageLabel(path) {
  if (path === "/") return "Raja Mishra | Java Backend Developer";
  if (path === "/dsa") return "Data Structures & Algorithms";
  if (path === "/java") return "Java Backend Arcade";
  if (path === "/java/guide") return "How Java Projects Work";
  if (path === "/java/simulator") return "Java & Spring Boot Simulator";

  const parts = path.split("/").filter(Boolean);
  const words = (value) => value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  if (parts[0] === "dsa") {
    if (parts[1] === "learn") return `${words(parts.slice(2).join(" "))} | DSA Learning`;
    return `${words(parts.slice(1).join(" "))} | Data Structures & Algorithms`;
  }
  if (parts[0] === "java") {
    if (parts[1] === "lab") return `${words(parts.slice(2).join(" "))} | Java Lab`;
    if (parts[1] === "play") return `${words(parts.slice(2).join(" "))} | Java Practice`;
    return `${words(parts.slice(1).join(" "))} | Java Backend`;
  }
  if (path === "/learning") return "Interactive Learning Tools";
  if (path === "/engineering") return "Engineering Projects & Case Studies";
  return words(parts.join(" "));
}

function pageDescription(path, label) {
  if (path === "/") {
    return "Raja Mishra is a Java backend developer working with Spring Boot, PostgreSQL, and AWS. Explore selected projects, experience, and Java learning tools.";
  }
  if (path === "/java/guide") {
    return "Follow a Java application from source code through JVM memory, Spring, HTTP requests, databases, deployment, and production troubleshooting.";
  }
  if (path.startsWith("/dsa")) {
    if (path === "/dsa") return "Practice data structures and algorithms with worked examples, interactive problem traces, and Java and Python solutions.";
    return `Learn ${label.toLowerCase()} with worked examples and interactive practice in Raja Mishra's DSA Arcade.`.slice(0, 155);
  }
  if (path.startsWith("/java")) {
    return `Read about ${label.toLowerCase()} with Java examples, interview questions, and interactive exercises.`.slice(0, 155);
  }
  if (path === "/engineering") {
    return "Case studies from Raja Mishra's software work, with the problem, implementation, and technical choices in each project.";
  }
  if (path === "/learning") {
    return "Practice software engineering concepts with short interactive tools and check what you understand as you go.";
  }
  return `Explore ${label} and more software engineering work by Raja Mishra.`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function replaceMeta(html, attribute, key, content) {
  const selector = new RegExp(`<meta\\s+${attribute}="${key}"[^>]*>`, "s");
  if (!selector.test(html)) throw new Error(`Missing ${attribute}=${key} metadata`);
  return html.replace(selector, `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`);
}

// Start the simulator's static dependencies alongside the application shell.
// Dynamic imports (chapter labs and other arcades) remain on demand.
async function simulatorHints() {
  const vite = JSON.parse(await readFile(resolve(BUILD, ".vite/manifest.json"), "utf8"));
  const visited = new Set();
  const hints = new Set();
  function visit(key) {
    if (visited.has(key)) return;
    visited.add(key);
    const chunk = vite[key];
    for (const dependency of chunk.imports || []) visit(dependency);
    hints.add('<link rel="modulepreload" crossorigin href="/' + chunk.file + '" />');
    for (const file of chunk.css || []) hints.add('<link rel="preload" as="style" crossorigin href="/' + file + '" />');
  }
  visit("index.html");
  hints.clear();
  visit("src/java/simulator/Simulator.js");
  return [...hints].join("\n");
}

async function writeRouteDocuments(routes) {
  // Remove our prior fallback when `npm run sitemap` is used on an existing
  // build. Otherwise every regenerated route would inherit homepage content.
  const template = (await readFile(resolve(BUILD, "index.html"), "utf8"))
    .replace(/<!--route-fallback:start-->[\s\S]*?<!--route-fallback:end-->/, "");
  if (!template.includes('<div id="root"></div>')) throw new Error("Missing empty app root. Run a fresh production build before regenerating the sitemap.");
  const withFallback = (html, fallback) => html.replace('<div id="root"></div>', `<div id="root"><!--route-fallback:start-->${fallback}<!--route-fallback:end--></div>`);
  const homeDescription =
    "Raja Mishra is a Java backend developer working with Spring Boot, PostgreSQL, and AWS. Explore selected projects, experience, and Java learning tools.";
  const homeFallback =
    `<main><h1>Raja Mishra | Java Backend Developer</h1>` +
    `<p>${escapeHtml(homeDescription)}</p></main>`;
  await writeFile(
    resolve(BUILD, "index.html"),
    withFallback(template, fallbackWithLinks("/", homeFallback, routes)),
    "utf8"
  );

  // Every public route has its own HTML document. Unknown URLs can therefore
  // use the host's real 404 response instead of rewriting to a 200 app shell.
  let missing = template
    .replace(/<title>[\s\S]*?<\/title>/, "<title>404 — Not Found | Raja Mishra</title>")
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, "")
    .replace(/\s*<link rel="canonical"[^>]*>/, "");
  missing = replaceMeta(missing, "name", "robots", "noindex, follow");
  missing = replaceMeta(missing, "name", "description", "This page could not be found. Explore the portfolio, Java labs, or DSA Arcade.");
  missing = withFallback(missing, '<main><h1>Page not found</h1><p>This page does not exist.</p><a href="/">Explore the portfolio</a></main>');
  await writeFile(resolve(BUILD, "404.html"), missing, "utf8");

  for (const route of routes) {
    if (route.path === "/") continue;

    const label = route.path.startsWith("/gate") ? route.label : pageLabel(route.path);
    const title = `${label} | Raja Mishra`;
    const description = fitDescription(route.description || pageDescription(route.path, label), route.path);
    const canonical = SITE + route.path;
    const fallback = fallbackWithLinks(route.path, route.fallbackHtml ||
      `<main><h1>${escapeHtml(label)}</h1>` +
      `<p>${escapeHtml(description)}</p></main>`, routes);

    let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
    // The Person JSON-LD in index.html describes the homepage profile. Do not
    // copy its homepage mainEntityOfPage value onto unrelated route documents.
    html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, "");
    html = html.replace(/<link rel="canonical" href="[^"]+" \/>/, `<link rel="canonical" href="${canonical}" />`);
    html = replaceMeta(html, "name", "description", description);
    html = replaceMeta(html, "property", "og:url", canonical);
    html = replaceMeta(html, "property", "og:title", title);
    html = replaceMeta(html, "property", "og:description", description);
    html = replaceMeta(html, "name", "twitter:title", title);
    html = replaceMeta(html, "name", "twitter:description", description);
    if (route.path === "/java/simulator") html = html.replace("</head>", (await simulatorHints()) + "\n</head>");
    html = withFallback(html, fallback);

    const output = resolve(BUILD, route.path.slice(1) + ".html");
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, html, "utf8");
  }
}

async function main() {
  try {
    await access(BUILD);
  } catch {
    console.log("No build directory yet — skipping sitemap.");
    return;
  }

  const problemPages = await problemRoutes();
  const javaPages = await javaRoutes();
  const routes = [...ROUTES, ...problemPages, ...javaPages, ...await gateRoutes()];
  const simulator = routes.find((route) => route.path === "/java/simulator");
  const simulatorData = await exportedData(resolve(JAVA, "simulator/lessons.js"));
  simulator.fallbackHtml = `<main><h1>Java &amp; Spring Boot Simulator</h1><p>Follow a guided learning path with interactive, browser-based teaching models and focused Java labs. These simulations do not execute Java or connect to a real database.</p>${simulatorData.LESSONS.map((lesson) => `<section><h2>${escapeHtml(lesson.title)}</h2><p>${escapeHtml(lesson.goal)}</p></section>`).join("")}</main>`;
  const dsaHub = routes.find((route) => route.path === "/dsa");
  const javaHub = routes.find((route) => route.path === "/java");
  dsaHub.fallbackHtml = linkListFallback(
    "Data Structures and Algorithms",
    "Practice algorithm patterns with interactive traces, worked examples, and Java and Python solutions.",
    routes.filter((route) => route.path.startsWith("/dsa/")).map((route) => ({ path: route.path, label: pageLabel(route.path) }))
  );
  javaHub.fallbackHtml = linkListFallback(
    "Java Backend Arcade",
    "Browse Java backend topics, hands-on labs, interview games, and a guided walkthrough of how Java projects run.",
    routes.filter((route) => route.path.startsWith("/java/")).map((route) => ({ path: route.path, label: pageLabel(route.path) }))
  );
  const labsHub = routes.find((route) => route.path === "/java/labs");
  labsHub.fallbackHtml = linkListFallback(
    "Java hands-on labs",
    "Choose a lab to explore Java collections, concurrency, databases, Spring, testing, and Git through interactive examples.",
    routes.filter((route) => route.path.startsWith("/java/lab/")).map((route) => ({ path: route.path, label: pageLabel(route.path) }))
  );

  await writeRouteDocuments(routes);

  const urls = routes.map(
    (r) =>
      "  <url>\n" +
      "    <loc>" + SITE + r.path + "</loc>\n" +
      "  </url>"
  ).join("\n");

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls +
    "\n</urlset>\n";

  await writeFile(resolve(BUILD, "sitemap.xml"), xml, "utf8");

  const robots =
    "User-agent: *\n" +
    "Allow: /\n\n" +
    "Sitemap: " + SITE + "/sitemap.xml\n";
  await writeFile(resolve(BUILD, "robots.txt"), robots, "utf8");

  console.log("Wrote sitemap.xml (" + routes.length + " pages), route metadata, and robots.txt for " + SITE);
}

main().catch((err) => {
  console.error("Sitemap generation failed: " + err.message);
  process.exitCode = 1;
});
