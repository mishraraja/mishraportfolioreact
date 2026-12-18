// Read literal public content without executing lesson code or importing secrets.
const fs = require("node:fs");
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
function add(id, title, href, content) {
  const text = content.filter((s) => typeof s === "string" && s.trim()).join(" ").replace(/\s+/g, " ").trim();
  if (!text) throw new Error("Missing public text: " + id);
  entries.push({ id, title, href, text });
}
// The palette shares the lazy GATE curriculum chunk with the course reader.
add("gate-hub","GATE CS Arcade","/gate",["GATE 2027 Computer Science syllabus, study book, original practice questions, official previous papers 2022 2023 2024 2025 2026, ten timed mock tests and saved progress."]);
add("gate-mocks","GATE CS mock tests","/gate/mocks",["Ten timed full-length original parameter-based practice mocks. 65 questions, 100 marks, 180 minutes, MCQ MSQ NAT and explanations."]);
add("gate-papers","GATE CS official past papers 2022–2026","/gate/papers",["Eight official CS master papers and answer keys, 520 scoring records and 520 worked solutions with detailed reasoning and subject links."]);
for (const tool of require("../src/learning/study/tools.json")) {
  add("learning:" + tool.slug, tool.title, "/learning/" + tool.slug, [tool.description]);
}
add("system-design", "System design playground", "/java/system-design", ["Simulate traffic, scale Spring Boot servers, route reads through Redis and PostgreSQL, and explore Kafka backlogs and network latency."]);
for (const item of require("../src/java/aws/lessons.json")) {
  add("aws:"+item.id, "AWS simulator · "+item.track, item.href, [item.title,item.summary,item.change,item.note,...item.nodes]);
}
const labs = data("src/java/labs/index.js").LABS;
for (const lab of labs) add("lab:" + lab.id, lab.title, "/java/lab/" + lab.id, [lab.blurb,...lab.takeaways,...lab.missions.map(m=>m.text)]);
for (const pattern of data("src/dsa/data/patterns.js").PATTERNS) add("pattern:"+pattern.id,pattern.name,"/dsa/learn/patterns#"+pattern.id,[pattern.tagline,pattern.idea,...pattern.signals,...pattern.pitfalls]);
const shortcuts = [
 ["java-interview","Java and Spring Boot interview questions","/java/interview","Study interview questions in learning order, with plain explanations, concise answers, code examples and saved understanding."],
 ["java-labs","Java hands-on labs","/java/labs","Practise Java collections, threads, Spring beans, requests, SQL, mocking and Git with interactive lab missions."],
 ["java-revise","Java interview revision sheet","/java/revise","Review concept explanations and interview answers, filter topics and print a concise revision sheet."],
 ["java-this-or-that","This or That: Java trade-offs","/java/play/this-or-that","Choose between Java backend concepts and learn why one fits the situation. Compare trade-offs with a timed practice game."],
 ["java-guess-output","Guess the Output: Java code puzzles","/java/play/guess-output","Predict output, exceptions and compilation behavior for tricky Java code snippets."],
 ["dsa-patterns","DSA pattern playbook","/dsa/learn/patterns","Recognize problem signals and choose hash maps, sliding windows, two pointers, graph traversal, dynamic programming and other algorithm patterns."],
 ["dsa-roadmap","Eight-week DSA study plan","/dsa/learn/roadmap","Follow an ordered study plan, watch, predict, code from memory, master and revise algorithm problems."],
 ["dsa-bigo","Big-O complexity lab","/dsa/learn/big-o","Compare constant, logarithmic, linear, quadratic and exponential growth, time and space complexity."],
 ["dsa-interview","Coding interview playbook","/dsa/learn/interview","Understand a problem, trace examples, describe brute force, optimize, code, test and explain complexity during an interview."],
 ["dsa-radar","Pattern Radar","/dsa/radar","Practise recognizing algorithm patterns from a problem statement before the timer runs out."],
];
for(const [id,title,href,text] of shortcuts)add(id,title,href,[text]);

fs.mkdirSync("src/search", {recursive:true});
fs.writeFileSync("src/search/extras.json",JSON.stringify(entries,null,2)+"\n");
console.log(`Search: ${entries.length} additional public pages and topics`);
