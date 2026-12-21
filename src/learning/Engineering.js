import { Link } from "react-router-dom";
import { useTitle } from "../dsa/useTitle";
import "./Learning.css";

const REPO = "https://github.com/mishraraja/mishraportfolioreact/blob/main/";
export default function Engineering() {
  useTitle("How this portfolio and learning app are built", "Read the technical case study behind Raja Mishra's portfolio and interactive learning app.");
  return <article className="learning-page container">
    <header><span className="eyebrow">Technical case study</span><h1>Building a portfolio with interactive learning tools</h1><p>How this site replays algorithms, simulates transactions and schedules revision.</p></header>
    <section className="learning-card"><h2>The idea</h2><p>The examples below cover the Java simulator, algorithm player and study tools.</p></section>
    <section className="learning-card"><h2>Architecture</h2><ol className="engineering-flow"><li><strong>Portfolio</strong><p>Projects, experience and the engineering decisions behind my work.</p></li><li><strong>Learning paths</strong><p>Java topics and DSA problems arranged into focused practice sessions.</p></li><li><strong>Interactive models</strong><p>Step through algorithms and explore how application components connect.</p></li><li><strong>Revision</strong><p>Missed questions go back into the review queue.</p></li></ol></section>
    <section className="learning-card"><h2>When checkout rolls back</h2><p>Each systems lesson has a shared sequence and two possible outcomes. In the checkout example, the same service call leads to a commit or a rollback depending on stock. The diagram, explanation and optional spoken track all use the current step.</p><Link to="/java/visual/checkout">Compare the two paths ↗</Link></section>
    <section className="learning-card"><h2>Algorithm playback</h2><p>Each DSA problem has a JavaScript tracer. It runs on a copy of the input and records frames containing data-structure panels, narration and optional prediction questions. The player moves between these frames instead of executing the algorithm again on every animation tick.</p><p>The recorder caps detailed playback at 400 frames and appends a final frame for longer traces. That limits recorded animation data; it is not a time limit on the algorithm itself. The Java and Python listings are study material, not executable submissions.</p><a href={REPO + "src/dsa/engine/trace.js"}>Read the tracer implementation ↗</a></section>
    <section className="learning-card"><h2>Progress and revision</h2><p>Quiz answers shape a personal revision schedule. Missed questions come back for another attempt, while successful reviews gradually increase the time between sessions.</p><p>Progress backups let you return to a previous checkpoint.</p><a href={REPO + "src/learning/storage.js"}>Read the revision code ↗</a></section>
    <section className="learning-card"><h2>Loading and offline access</h2><p>Each learning area loads when you open it, keeping the homepage focused. Downloaded lessons support practice without a connection.</p><a href={REPO + "public/offline-worker.js"}>Read the offline implementation ↗</a></section>
    <section className="learning-card"><h2>Quality and accessibility</h2><p>Automated checks cover algorithm results, progress tracking and account actions. Browser tests check mobile layouts, keyboard navigation and readable colour contrast. Build budgets keep page downloads small.</p></section>
    <nav className="learning-actions" aria-label="Case study links"><Link to="/java/system-design">System design playground</Link><Link to="/learning">Learning tools</Link><Link to="/">Back to portfolio</Link><a href="https://github.com/mishraraja/mishraportfolioreact">Source repository ↗</a></nav>
  </article>;
}
