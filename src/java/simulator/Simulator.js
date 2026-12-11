import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTitle } from "../../dsa/useTitle";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { readProgress, recordAnswer } from "../../learning/storage";
import { rememberLearning, useProgressState } from "../../learning/progressStore";
import { getLab } from "../labs";
import { useJavaProgress } from "../progress";
import { LESSONS } from "./lessons";
import { requestTrace, runtimeTrace, startupTrace } from "./model.mjs";
import { FlowDiagram } from "./FlowDiagram";
import { useReadingFocus } from "../../hooks/useReadingFocus";
import { VISUALS } from "./visuals";
import "./Simulator.css";

const DEFAULTS = { authenticated: true, quantity: 2, duplicate: false, transactional: true, dependencyPresent: true };
const EMPTY = {};
const LABELS = { stock: "Durable stock", orders: "Durable orders", pendingStock: "Uncommitted stock", transaction: "Transaction", sql: "Illustrative SQL statements", status: "HTTP response", artifact: "Artifact", process: "Process", stack: "Thread stack", heap: "Heap model", application: "Application", beans: "Example beans created", dependencies: "Dependencies", listener: "Readiness" };

export default function Simulator() {
  useTitle("Java & Spring Boot Simulator", "Understand Java runtime, Spring startup, HTTP requests, transactions and backend behavior through guided simulations and practical labs.");
  const [search, setSearch] = useSearchParams();
  const lesson = LESSONS.find((item) => item.id === search.get("chapter")) || LESSONS[0];
  const { visit, mission, labRecord } = useJavaProgress();
  const reduced = useReducedMotion();
  const [checkpoints, setCheckpoints] = useProgressState("simulator", EMPTY);
  const settings = checkpoints[lesson.id]?.settings || DEFAULTS;
  const position = checkpoints[lesson.id]?.position || 0;
  const setPosition = useCallback(action => setCheckpoints(previous => {
    const checkpoint = previous[lesson.id] || { position: 0, settings: DEFAULTS };
    return { ...previous, [lesson.id]: { ...checkpoint, position: typeof action === "function" ? action(checkpoint.position) : action, updatedAt: Date.now() } };
  }), [lesson.id, setCheckpoints]);
  const [playing, setPlaying] = useState(false);
  const [choice, setChoice] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [studioRef, revealStudio] = useReadingFocus({ focus: false, always: false });
  const [studioView, setStudioView] = useState("explanation");
  const [readoutRef, revealReadout] = useReadingFocus({ always: false });
  const reviews = readProgress("reviews") || {};
  const lessonHeading = useRef(null);
  const changingChapter = useRef(false);
  const lab = lesson.lab ? getLab(lesson.lab) : null;
  const missions = lab ? labRecord(lab.id).missions : [];
  const trace = useMemo(() => lesson.id === "runtime" ? runtimeTrace() : lesson.id === "startup" ? startupTrace(settings) : lesson.id === "request" ? requestTrace(settings) : null, [lesson.id, settings]);
  const last = trace ? trace.frames.length - 1 : 0;
  const index = Math.min(position, last);
  const frame = trace?.frames[index];
  const finished = !trace || index === last;

  useEffect(() => { visit("/java/simulator?chapter=" + lesson.id); rememberLearning("/java/simulator?chapter=" + lesson.id, lesson.title); }, [visit, lesson.id, lesson.title]);
  useEffect(() => {
    setPlaying(false); setChoice(null); setFeedback("");
    if (changingChapter.current) {
      lessonHeading.current?.focus({ preventScroll: true });
      lessonHeading.current?.scrollIntoView({ block: "start", behavior: "instant" });
      changingChapter.current = false;
    }
  }, [lesson.id]);
  useEffect(() => {
    if (!playing || reduced || !trace || index === last) return undefined;
    const timer = setTimeout(() => setPosition((value) => Math.min(value + 1, last)), 8000);
    return () => clearTimeout(timer);
  }, [playing, reduced, trace, index, last, setPosition]);

  const complete = useCallback((id) => {
    if (!lab?.missions.some((item) => item.id === id)) return;
    mission(lab.id, id, lab.missions.length);
  }, [lab, mission]);

  function configure(patch) { setCheckpoints(previous => ({ ...previous, [lesson.id]: { position: 0, settings: { ...(previous[lesson.id]?.settings || DEFAULTS), ...patch }, updatedAt: Date.now() } })); setPlaying(false); }
  function chooseChapter(id) { if (id === lesson.id) return; changingChapter.current = true; setSearch({ chapter: id }); }
  function toggleWalkthrough() { revealStudio(); setPlaying(value => !value); }
  function move(next) { revealStudio(); if (readoutRef.current) readoutRef.current.scrollTop = 0; setPlaying(false); setPosition(Math.max(0, Math.min(last, next))); }
  function check() {
    if (choice === null) return;
    const correct = choice === lesson.answer;
    const saved = recordAnswer("java-simulator:" + lesson.id, lesson.title + " — simulator", "/java/simulator?chapter=" + lesson.id, correct);
    setFeedback((correct ? "Correct. " : "Try the explanation again. ") + lesson.explanation + (saved ? " Saved for spaced review in Learning tools." : ""));
  }

  return <article className="simulator">
    <header className="simulator__header"><span className="eyebrow">Guided learning · No setup needed</span><h1>Java & Spring Boot Simulator</h1><p>See the moving parts. Change one thing. Understand why the outcome changes.</p><p className="simulator__scope">A browser-based teaching model for Java and a servlet-based Spring MVC/JPA application. It does not execute Java or connect to a real database. The focused labs illustrate individual behaviors and their stated assumptions.</p></header>
    <div className="simulator__layout">
      <nav className="simulator__chapters" aria-label="Simulator chapters"><span className="eyebrow">Your learning path</span>{LESSONS.map((item, number) => <button key={item.id} type="button" onClick={() => chooseChapter(item.id)} aria-current={lesson.id === item.id ? "step" : undefined}><span>{String(number + 1).padStart(2, "0")}</span><span>{item.title}{reviews["java-simulator:" + item.id] && <small>Practised</small>}</span></button>)}</nav>
      <div className="simulator__workspace" key={lesson.id}>
        <div className="simulator__lesson"><div className="simulator__chapter-switch"><span className="eyebrow">Chapter {LESSONS.indexOf(lesson) + 1} of {LESSONS.length}</span><div><button type="button" disabled={LESSONS.indexOf(lesson) === 0} onClick={() => chooseChapter(LESSONS[LESSONS.indexOf(lesson)-1].id)}>Previous chapter</button><button type="button" disabled={LESSONS.indexOf(lesson) === LESSONS.length-1} onClick={() => chooseChapter(LESSONS[LESSONS.indexOf(lesson)+1].id)}>Next chapter</button></div></div><h2 ref={lessonHeading} tabIndex={-1}>{lesson.title}</h2><p>{lesson.goal}</p><ol className="simulator__method" aria-label="How to learn"><li><span>01</span> Observe the flow</li><li><span>02</span> Change one thing</li><li><span>03</span> Recall the reason</li></ol></div>
        {lesson.id === "startup" && <div className="simulator__settings"><label><input type="checkbox" checked={settings.dependencyPresent} onChange={(event) => configure({ dependencyPresent: event.target.checked })} /> Provide the required repository bean</label><p>Turn it off to see why a missing dependency prevents readiness.</p></div>}
        {lesson.id === "request" && <div className="simulator__settings">
          <div className="simulator__presets" role="group" aria-label="Request scenarios"><button onClick={() => configure(DEFAULTS)}>Successful order</button><button onClick={() => configure({ ...DEFAULTS, duplicate: true })}>Duplicate + transaction</button><button onClick={() => configure({ ...DEFAULTS, duplicate: true, transactional: false })}>Duplicate without transaction</button></div>
          <div className="simulator__inputs"><label><input type="checkbox" checked={settings.authenticated} onChange={(event) => configure({ authenticated: event.target.checked })} /> Authenticated</label><label><input type="checkbox" checked={settings.transactional} onChange={(event) => configure({ transactional: event.target.checked })} /> Service transaction</label><label><input type="checkbox" checked={settings.duplicate} onChange={(event) => configure({ duplicate: event.target.checked })} /> Duplicate reference</label><label>Quantity<input type="number" min="0" max="20" value={settings.quantity} onChange={(event) => configure({ quantity: event.target.value === "" ? "" : Number(event.target.value) })} /></label></div>
          <p>Changing a setting restarts this request. Each run starts with 10 stock units.</p>
        </div>}
        <section ref={studioRef} data-reading-workspace className={"simulator__studio" + (trace ? " simulator__studio--trace" : "")} data-view={studioView} aria-label="Interactive learning workspace">
        {trace && <div className="simulator__views" role="group" aria-label="Workspace view"><button aria-pressed={studioView === "explanation"} onClick={() => setStudioView("explanation")}>Explanation</button><button aria-pressed={studioView === "diagram"} onClick={() => setStudioView("diagram")}>Diagram</button></div>}
        <FlowDiagram key={lesson.id} lessonId={lesson.id} trace={trace} index={index} onExplore={(next, { keyboard }) => { if (!keyboard) { setStudioView("explanation"); if (window.matchMedia("(max-width:700px)").matches) revealReadout(); } move(next); }} />
        {trace && <>
          <div ref={readoutRef} tabIndex={0} role="region" aria-label="Current step explanation" className="simulator__readout" aria-live="polite" aria-atomic="true"><span className="eyebrow">What happens now · {frame.node}</span><h3>{frame.title}</h3><p>{frame.explanation}</p><div className="simulator__term"><strong>{frame.term}</strong><span>{frame.meaning}</span></div></div>
          <progress className="simulator__progress" aria-label="Walkthrough progress" value={index+1} max={trace.frames.length} />
          <div className="simulator__controls"><button disabled={index === 0} onClick={() => move(index - 1)}>← Previous step</button><button className="simulator__primary" disabled={index === last} onClick={() => move(index + 1)}>Next step →</button><button disabled={reduced || index === last} onClick={toggleWalkthrough}>{playing && index < last && !reduced ? "Pause walkthrough" : "Play walkthrough"}</button><button onClick={() => move(0)}>Restart walkthrough</button><span>Step {index + 1} / {trace.frames.length}</span></div>
        </>}
        </section>
        {trace && <>
          {reduced && <p className="simulator__note">Motion is paused. Use Next step to explore at your own pace.</p>}
          <section className="simulator__state" aria-label="Current application state"><h3>State at this step</h3><dl>{Object.entries(frame.snapshot).map(([key, value]) => <div key={key}><dt>{LABELS[key] || key}</dt><dd>{String(value)}</dd></div>)}</dl></section>
          <details className="simulator__code"><summary>Show the illustrative code for this step</summary><pre><code>{frame.code}</code></pre></details>
          <details className="simulator__log"><summary>Review the trace so far ({index + 1} events)</summary><ol>{trace.frames.slice(0, index + 1).map((item, number) => <li key={number}><strong>{item.node}</strong> · {item.title}</li>)}</ol></details>
        </>}
        {lab && <section className="simulator__lab" aria-label="Hands-on simulator"><div className="simulator__lab-intro"><h3>Try it yourself</h3><p>{lab.blurb}</p><p>Use the controls below. Lab missions also count toward your existing Java progress.</p></div><lab.Component complete={complete} /><details className="simulator__missions"><summary>Lab goals ({missions.length} completed)</summary><ul>{lab.missions.map((item) => <li key={item.id}>{missions.includes(item.id) ? "✓ " : "○ "}{item.text}</li>)}</ul></details></section>}
        <aside className="simulator__memory" aria-label="Remember this"><span className="eyebrow">Remember this</span><h3>{VISUALS[lesson.id].memory}</h3><p>{VISUALS[lesson.id].analogy}</p><Link to="/learning">Revisit your saved questions →</Link></aside>
        {finished && <section className="simulator__quiz" aria-labelledby="sim-quiz"><h3 id="sim-quiz">Check your understanding</h3><p className="simulator__recall">Look away from the diagram. Explain the idea in your own words, then choose an answer.</p><fieldset><legend>{lesson.question}</legend>{lesson.choices.map((text, number) => <label key={text}><input type="radio" name="sim-answer" checked={choice === number} onChange={() => { setChoice(number); setFeedback(""); }} />{text}</label>)}</fieldset><button className="simulator__primary" disabled={choice === null || Boolean(feedback)} onClick={check}>Check answer</button>{feedback && <p role="status">{feedback}</p>}</section>}
        <nav className="simulator__related" aria-label="Continue this topic"><h3>Go a little deeper</h3>{lesson.links.map(([to, label]) => <Link key={to} to={to}>{label} →</Link>)}{LESSONS.indexOf(lesson) < LESSONS.length - 1 && <button className="simulator__primary" onClick={() => chooseChapter(LESSONS[LESSONS.indexOf(lesson) + 1].id)}>Next chapter →</button>}</nav>
      </div>
    </div>
    <details className="simulator__sources"><summary>Model assumptions and source references</summary><p>The Java runtime chapter shows logical execution areas, not an exact physical allocation map. The startup sequence is illustrative. Request simulations use configured validation, security and exception handling, explicit repository flushes, and a transactional proxy boundary. Repository writes use separate transactions when the outer service transaction is disabled. SQL counts describe this example only; mappings, concurrency, database isolation and framework configuration can change real behavior.</p><ul><li><a href="https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html">JVM runtime areas</a></li><li><a href="https://docs.spring.io/spring-framework/reference/core/beans/basics.html">Spring container and beans</a></li><li><a href="https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html">Spring transaction rollback rules</a></li><li><a href="https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/responseentity.html">Spring MVC responses</a></li></ul></details>
  </article>;
}
