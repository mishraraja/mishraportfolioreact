import VisualPreview from "../../studio/VisualPreview";
import { Link } from "react-router-dom";
import { WORLDS, getWorld } from "../data/worlds";
import { LABS, getLab } from "../labs";
import { CONCEPTS } from "../data";
import { useJavaProgress } from "../progress";
import { useTitle } from "../../dsa/useTitle";
import catalog from "../data/interview/catalog.json";

const PATH = [
  { title: "Understand Java first", text: "Start with objects, references and the JVM.", worlds: ["core-java", "oop"] },
  { title: "Work with data and threads", text: "Choose collections and make shared state safe.", worlds: ["collections", "concurrency"] },
  { title: "Build a Spring application", text: "Connect requests, services, transactions and SQL.", worlds: ["spring", "database"] },
  { title: "Test and deliver it", text: "Handle failure, prove behavior and work with a team.", worlds: ["microservices", "testing", "git", "agile"] },
];

export function JavaHub() {
  useTitle("Java Backend Arcade — learn one step at a time", "Start Java and Spring Boot with a guided simulator, a clear learning path, practical labs and focused interview revision.");
  const { state, xp, learned, labRecord, bossRecord } = useJavaProgress();
  const understood = CONCEPTS.filter((concept) => learned(concept.id)).length;
  const cleared = LABS.filter((lab) => labRecord(lab.id).done).length;
  const world = getWorld((state.last || "").split("/").pop());
  const lab = getLab((state.last || "").split("/").pop());
  const resume = state.last?.startsWith("/java/interview") ? { to: state.last, label: "interview practice" } : state.last === "/java/simulator" ? { to: state.last, label: "the simulator" } : world ? { to: "/java/" + world.id, label: world.name } : lab ? { to: "/java/lab/" + lab.id, label: lab.title } : null;
  return <div className="jhub beginner-hub">
    <header className="beginner-hub__header"><span className="eyebrow">Java learning studio</span><h1 className="arcade-title">Java backend,<br />one step at a time.</h1><p className="arcade-lede">New to Java or Spring Boot? Start with the simulator. Then follow the path below and practise one concept at a time.</p><div className="welcome__actions"><Link className="hub__btn hub__btn--primary" to="/java/simulator">Start the guided simulator →</Link>{resume && <Link className="hub__btn" to={resume.to}>Continue {resume.label} →</Link>}</div></header>
    <Link to="/learning/code" className="design-entry"><strong>Java playground</strong><span>Write Java, run programs and check your solutions.</span><b>Start coding</b></Link>
    <Link to="/java/system-design" className="design-entry"><strong>System design playground</strong><span>Scale Spring Boot, connect Redis and simulate outages.</span><b>Open playground →</b></Link>
    <Link to="/java/aws" className="aws-entry"><strong>AWS for Java developers</strong><span>Route a request, read a receipt, recover a database and process a queue.</span><b>Open simulator →</b></Link>
    <VisualPreview area="java"/>
    <section className="beginner-hub__start" aria-labelledby="java-start"><div><span className="eyebrow">01 · See the big picture</span><h2 id="java-start">How does an application actually work?</h2><p>Follow source code into the JVM, watch Spring wire the beans, and trace a request through a transaction. Change an input and see the result.</p><Link to="/java/simulator">Explore all 9 simulator chapters →</Link></div><div className="beginner-hub__flow" aria-label="A simple application architecture"><span>HTTP request</span><i aria-hidden="true">↓</i><span>Controller → Service</span><i aria-hidden="true">↓</i><span>Repository → Database</span><small>The simulator explains each part.</small></div></section>
    <section className="arcade-section" aria-labelledby="java-path"><span className="eyebrow">02 · Learn the building blocks</span><h2 id="java-path">Your learning path</h2><p className="beginner-hub__sub">Read an explanation, try the related lab, then check your understanding. Move at your own pace.</p><div className="study-path">{PATH.map((chapter, index) => <section key={chapter.title}><span className="study-path__number">{index + 1}</span><div><h3>{chapter.title}</h3><p>{chapter.text}</p><div className="study-path__topics">{chapter.worlds.map((id) => { const item = WORLDS.find((value) => value.id === id); return <Link key={id} to={"/java/" + id} className="jworld"><strong>{item.name}</strong><span aria-hidden="true">→</span></Link>; })}</div></div></section>)}</div></section>
    <section className="arcade-section" aria-labelledby="java-practice"><span className="eyebrow">03 · Practise when you are ready</span><h2 id="java-practice">Choose a focused exercise.</h2><div className="beginner-hub__tools"><Link to="/java/interview"><strong>{catalog.questions.length} interview questions</strong><span>Plain explanations, interview answers and follow-up practice in learning order.</span></Link><Link to="/java/labs"><strong>{LABS.length} hands-on labs</strong><span>Collections, threads, SQL, Spring, testing and Git.</span></Link><Link to="/java/guide"><strong>How Java projects work</strong><span>A longer guide to build, runtime and deployment.</span></Link><Link to="/java/revise"><strong>Revision sheet</strong><span>Search concepts and review interview reminders.</span></Link><Link to="/java/play/this-or-that"><strong>This or That</strong><span>Compare choices when you want a challenge.</span></Link><Link to="/java/play/guess-output"><strong>Guess the Output</strong><span>Predict what short Java examples do.</span></Link><Link to="/learning"><strong>Progress and backups</strong><span>Review missed questions or move your saved progress.</span></Link></div></section>
    <details className="optional-exploration"><summary>Your progress · {xp} XP · {understood} concepts understood</summary><p>{understood} / {CONCEPTS.length} concepts · {cleared} / {LABS.length} labs completed · {WORLDS.filter((item) => bossRecord(item.id)?.won).length} chapter quizzes completed.</p><p><Link to="/learning">Review your progress →</Link></p></details>
  </div>;
}
