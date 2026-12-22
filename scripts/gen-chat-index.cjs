// Read literal public content without executing lesson code or importing secrets.
const fs = require("node:fs");
const path = require("node:path");
const { parse } = require("@babel/parser");
function literal(node) {
  if (!node) return undefined;
  if (["StringLiteral", "NumericLiteral", "BooleanLiteral"].includes(node.type)) return node.value;
  if (node.type === "TemplateLiteral" && !node.expressions.length) return node.quasis[0].value.cooked;
  if (node.type === "ArrayExpression") return node.elements.map(literal);
  if (node.type === "ObjectExpression") return Object.fromEntries(node.properties.filter((p) => p.type === "ObjectProperty" && !p.computed).map((p) => [p.key.name || p.key.value, literal(p.value)]));
  return undefined;
}
function data(file) {
  const ast = parse(fs.readFileSync(file, "utf8"), { sourceType: "module" });
  return Object.fromEntries(ast.program.body.filter((n) => n.type === "ExportNamedDeclaration" && n.declaration?.type === "VariableDeclaration").flatMap((n) => n.declaration.declarations.map((d) => [d.id.name, literal(d.init)])));
}
const entries = [];
const problems = [], concepts = [];
function add(id, title, href, content) {
  const text = content.filter((s) => typeof s === "string" && s.trim()).join(" ").replace(/\s+/g, " ").trim();
  if (!text) throw new Error("Missing public text: " + id);
  entries.push({ id, title, href, text });
}
const { profile, focusAreas } = data("src/data/profile.js");
add("profile", "About Raja", "/#about", [profile.positioning, ...profile.bio, profile.education.degree, "Education: " + profile.education.period, "Interests: " + profile.hobbies.join(", ")]);
add("skills", "Skills", "/#skills", focusAreas.map((a) => a.label + ": " + a.detail));
add("contact", "Contact Raja", "/#contact", ["Email: " + profile.social.email, "LinkedIn: " + profile.social.linkedin, "GitHub: " + profile.social.github, profile.openToWork ? "Raja is open to work." : "Check the contact section for availability."]);
add("resume", "Resume access request", "/#contact", ["Request Raja Mishra's resume by email from the contact section."]);
const { projects } = data("src/data/projects.js");
add("projects", "Projects overview", "/#projects", ["Projects: " + projects.map((p) => p.title).join(", ") + "."]);
for (const p of projects) add("project:" + p.id, p.title, "/#projects", [p.description, p.problem, p.solution, "Role: " + p.role, "Stack: " + p.stack.join(", "), p.period]);
for (const file of fs.readdirSync("src/dsa/data/problems").filter((f) => f.endsWith(".js")).sort()) {
  for (const values of Object.values(data(path.join("src/dsa/data/problems", file)))) {
    if (!Array.isArray(values)) continue;
    for (const p of values.filter((p) => p?.slug)) {
      problems.push({ slug: p.slug, title: p.title, world: p.world });
      add("dsa:" + p.slug, p.title, "/dsa/" + p.slug, [p.statement, p.insight, "Pattern: " + p.pattern, p.complexity && `Time: ${p.complexity.time}. Space: ${p.complexity.space}. ${p.complexity.why}`]);
    }
  }
}
for (const file of fs.readdirSync("src/java/data/topics").filter((f) => f.endsWith(".js")).sort()) {
  for (const c of data(path.join("src/java/data/topics", file)).concepts || []) {
    concepts.push({ id: c.id, title: c.title, world: file.slice(0, -3) });
    add("java:" + c.id, c.title, "/java/" + file.replace(/\.js$/, ""), [c.say, ...(c.points || [])]);
  }
}
add("dsa", "DSA Arcade", "/dsa", ["DSA Arcade contains animated interview problems, Java and Python solutions, quizzes, a pattern playbook, an eight-week roadmap and browser-saved progress."]);
add("java", "Java Backend Arcade", "/java", ["Java Backend Arcade includes topic worlds, concept cards, interactive labs, topic quizzes, games and a revision sheet. Labs are browser simulations, not a Java runtime."]);
const gate = data("src/gate/curriculum.js");
add("gate", "GATE CS Arcade", "/gate", ["GATE 2027 Computer Science preparation: 55 textbook lessons covering all ten supplied CS sections plus aptitude, 110 worked lesson examples, 110 additional solved exercises, recall sheets and 520 original explanations for every question in eight official 2022–2026 CS papers. Read original wording and diagrams in the official linked PDFs. Ten 65-question, 100-mark, 180-minute mocks use ten parameter sets of 65 original question families with fully worked answers; these are recurring-skill practice rather than ten independent calibrated papers. Saved lessons, timed drafts, scoring, mistake notebooks, account sync, backups and downloaded offline textbook/solutions support the full study workflow. Visit /gate/learn, /gate/papers, /gate/practice and /gate/mocks."]);
for (const chapter of gate.CHAPTERS) add("gate-chapter:"+chapter.id,"GATE CS: "+chapter.title,"/gate/learn#"+chapter.id,[chapter.summary,chapter.syllabus]);
for (const tool of require("../src/learning/study/tools.json")) {
  add("learning:" + tool.slug, tool.title, "/learning/" + tool.slug, [tool.description]);
}
add("system-design", "System design playground", "/java/system-design", ["Simulate traffic, scale Spring Boot servers, route reads through Redis and PostgreSQL, and explore Kafka backlogs and network latency."]);
for (const item of require("../src/java/aws/lessons.json")) {
  add("aws:"+item.id, "AWS simulator · "+item.track, item.href, [item.title,item.summary,item.change,item.note,...item.nodes]);
}
const simulatorLessons = data("src/java/simulator/lessons.js").LESSONS;
add("java-simulator", "Java and Spring Boot Simulator", "/java/simulator", ["A guided, beginner-friendly simulator covering Java runtime, Spring startup, request flow, database transactions, collections, concurrency, JPA queries, service failures, testing and Git. Each chapter has an interactive ray diagram with forward and return connections, selectable components, motion controls and memory cues. Change authentication, quantity, duplicate references and transaction boundaries to compare outcomes. Check your understanding and save questions for spaced review. Runs in the browser without executing Java."]);
for (const lesson of simulatorLessons) add("simulator:" + lesson.id, lesson.title + " simulator", "/java/simulator?chapter=" + lesson.id, [lesson.goal, lesson.question, lesson.explanation]);
const { LESSONS, MEMORY_AREAS, GLOSSARY, START_STEPS } = data("src/java-guide/content.js");
add("java-project-guide", "How Java projects work", "/java/guide", [
  "A version-neutral Java systems guide from source code to JVM startup, memory, Spring, HTTP requests, database operations, deployment and production diagnostics.",
  ...START_STEPS.flatMap((step) => [step.title, step.happens, step.memory, step.inspect]),
  ...MEMORY_AREAS.flatMap((area) => [area.name, area.stores, area.detail, area.symptom]),
  ...GLOSSARY.flatMap(([term, definition]) => [term, definition]),
]);
for (const lesson of LESSONS) {
  add("java-guide:" + lesson.id, lesson.title, "/java/guide#" + lesson.id, [
    lesson.summary,
    lesson.analogy,
    lesson.explanation,
    ...(lesson.internals || []),
    lesson.exampleTitle,
    lesson.example,
    ...(lesson.mistakes || []),
    lesson.exercise,
  ]);
}
for (const scene of require("../src/studio/scenes.json")) {
  add("studio:" + scene.id, scene.track + " · " + scene.title, "/" + scene.area + "/visual/" + scene.id,
    [scene.summary, ...scene.nodes, ...scene.steps.map(step => step[2]), scene.quiz[3]]);
}
add("learning", "Progress, backups and offline learning", "/learning", ["Review missed questions, follow your revision schedule, download a progress backup and practise with downloaded lessons offline."]);
add("engineering", "How this site works", "/engineering", ["Explore the design and engineering behind the Java simulators, algorithm playback, guided lessons and revision tools."]);
if (new Set(entries.map((e) => e.id)).size !== entries.length) throw new Error("Duplicate chat source IDs");
fs.mkdirSync("src/chat", { recursive: true });
fs.writeFileSync("src/chat/site-index.json", JSON.stringify(entries, null, 2) + "\n");
console.log(`Chat index: ${entries.length} public sources`);

// The progress page only needs navigation metadata. Keep the full lesson
// text, code and animations in their respective route chunks.
function ordered(items, area) {
  const order = data("src/" + area + "/data/worlds.js").WORLDS.map(w => w.id);
  if (items.some(item => !order.includes(item.world))) throw new Error("Unknown " + area + " world");
  return items.sort((a, b) => order.indexOf(a.world) - order.indexOf(b.world));
}
const summary = ({ id, title }) => ({ id, title });
const catalog = {
  AWS: require("../src/java/aws/lessons.json").map(({ id, title, href }) => ({ id, title, href })),
  PROBLEMS: ordered(problems, "dsa").map(({ slug, title }) => ({ slug, title })),
  CONCEPTS: ordered(concepts, "java"),
  GUIDE: LESSONS.map(summary),
  SIMULATOR: simulatorLessons.map(summary),
  GATE: gate.LESSONS.map(summary),
};
fs.writeFileSync("src/learning/catalog.json", JSON.stringify(catalog, null, 2) + "\n");
