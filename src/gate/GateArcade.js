import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useParams, useLocation } from "react-router-dom";
import { useTitle } from "../dsa/useTitle";
import { recordPractice, useProgressState } from "../learning/progressStore";
import { recordAnswer } from "../learning/storage";
import { CHAPTERS, LESSONS, STUDY_PLAN } from "./curriculum";
import { MOCKS, makeMock, scorePaper, gradeQuestion, isAnswered, isValidNumber, displayAnswer } from "./questions";
import PAPERS from "./papers.json";
import { SOLUTIONS, solutionFor } from "./solutions";
import { EMPTY_GATE, finishAttempt, newAttempt, remainingSeconds } from "./progress";
import Textbook from "./Textbook";
import AnswerInput from "./AnswerInput";
import ExamRoom, { ExamInstructions, OFFICIAL_MOCKS } from "./ExamRoom";
import { useContent, unpackSolution } from "./content";
import "./GateArcade.css";
import "./ExamRoom.css";

const chapterOf = id => CHAPTERS.find(c=>c.id===id);
const lessonOf = id => LESSONS.find(l=>l.id===id);
const paperOf = id => makeMock(id) || PAPERS.find(p=>p.id===id);
const subjectOf = (q,paperId) => lessonOf(q.lesson||solutionFor(paperId,q.number)?.lesson)?.chapter||q.chapter;
const percent = (n,d) => d?Math.round(100*n/d):0;
const clock = n => `${Math.floor(n/3600)}:${String(Math.floor(n/60)%60).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`;
const shownResponse = r => Array.isArray(r)?r.join(", ")||"Not answered":r||"Not answered";
function External({ href, children }) { return <a href={href} target="_blank" rel="noreferrer">{children}<span aria-hidden="true"> ↗</span><span className="sr-only"> (opens in a new tab)</span></a>; }
function Intro({ eyebrow, title, children }) { return <header className="gate-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{children}</header>; }
function SolutionDetails({ label, initialOpen=false, children }) {
  const [open,setOpen]=useState(initialOpen);
  useEffect(()=>{if(initialOpen)setOpen(true);},[initialOpen]);
  return <details open={open} onToggle={e=>setOpen(e.currentTarget.open)}><summary>{label}</summary>{open&&children}</details>;
}
function Missing() { return <section className="gate-panel"><h1>Study page not found</h1><p>Choose a lesson or test from the GATE CS library.</p><Link to="/gate">Return to GATE Arcade</Link></section>; }
function Rules() { return <div className="gate-rules"><div><strong>180 minutes</strong><span>65 questions · 100 marks</span></div><div><strong>MCQ</strong><span>One choice. Wrong: −⅓ or −⅔.</span></div><div><strong>MSQ</strong><span>All correct choices. No partial marks.</span></div><div><strong>NAT</strong><span>Enter a number within the key's range.</span></div><p>MSQ and NAT have no negative marking. Unanswered questions score zero, except an official “marks to all” award. Timed sessions continue while you leave the page or close the tab.</p></div>; }

function Hub() {
  useTitle("GATE CS Arcade", "Study the GATE 2027 CS syllabus with worked lessons, official 2022–2026 paper companions and ten timed practice mocks.");
  const [progress]=useProgressState("gate",EMPTY_GATE);
  const done=LESSONS.filter(l=>progress.lessons[l.id]).length;
  const next=LESSONS.find(l=>!progress.lessons[l.id])||LESSONS[0];
  const draft=Object.entries(progress.exams).find(([,a])=>!a.submittedAt);
  return <>
    <Intro eyebrow="GATE 2027 / Computer Science & Information Technology" title={<>One syllabus.<br/><span>A clear path forward.</span></>}><p>Build the foundations. Work through the reasoning. Put your knowledge to the test.</p><div className="gate-actions"><Link className="gate-primary" to={`/gate/learn/${next.id}`}>{done?"Continue reading":"Start with the foundations"} <span aria-hidden="true">→</span></Link><Link to="/gate/papers">Explore past papers</Link></div></Intro>
    <Link className="studio-invite" to="/studio/cache"><span>◈ &nbsp; Systems studio</span> Calculate cache access time step by step <b>↗</b></Link>
    <dl className="gate-metrics"><div><dt>Learning chapters</dt><dd>10 <small>+ aptitude</small></dd></div><div><dt>Worked lessons</dt><dd>{LESSONS.length}</dd></div><div><dt>Official paper years</dt><dd>2022–26</dd></div><div><dt>Timed mock tests</dt><dd>10</dd></div></dl>
    {draft && <aside className="gate-notice"><strong>You have a test in progress.</strong><Link to={`/gate/test/${draft[0]}`}>Return to {paperOf(draft[0])?.title||"your test"} →</Link></aside>}
    <section className="gate-section"><div className="gate-section-heading"><div><span className="eyebrow">Your flight plan</span><h2>Learn. Practice. Review.</h2></div><span>{done} / {LESSONS.length} lessons marked understood</span></div><div className="gate-paths"><Link to="/gate/learn"><span>01 / Understand</span><h3>The study book</h3><p>Definitions, methods, worked examples, mistakes to avoid and self-checks, mapped to the supplied syllabus.</p><strong>Open the chapters →</strong></Link><Link to="/gate/papers"><span>02 / Apply</span><h3>Five years of GATE CS</h3><p>Eight official master papers, all 520 answer-key records, and {SOLUTIONS.length} worked solutions.</p><strong>Study the official papers →</strong></Link><Link to="/gate/mocks"><span>03 / Rehearse</span><h3>The exam room</h3><p>Ten full-length practice papers, a running clock, review flags, automatic scoring and a question-by-question debrief.</p><strong>Choose a mock test →</strong></Link></div></section>
    <section className="gate-section"><div className="gate-section-heading"><div><span className="eyebrow">The complete syllabus map</span><h2>Follow the connections.</h2></div><Link to="/gate/learn">Browse every lesson →</Link></div><div className="gate-chapter-grid">{CHAPTERS.map(c=><Link key={c.id} to={`/gate/learn#${c.id}`}><span>{c.number}</span><div><h3>{c.title}</h3><p>{c.summary}</p></div><span aria-hidden="true">↗</span></Link>)}</div></section>
    <section className="gate-section"><span className="eyebrow">A suggested 16-week route</span><h2>Make study time count.</h2><p>Adjust the pace to your starting point. Reproduce examples without notes before marking a lesson understood.</p><ol className="gate-plan">{STUDY_PLAN.map(p=><li key={p.weeks}><span>Weeks {p.weeks}</span><div><h3>{p.focus}</h3><p>{p.task}</p></div></li>)}</ol></section>
    <section className="gate-panel"><h2>Know what you are practising.</h2><p>The lessons follow your supplied CS syllabus. General Aptitude is an additional track. Official papers remain on the organising institute's website so you can read the original wording and diagrams. The mock tests contain original parameter-based practice; they are not official papers or predictions.</p><p>The study book develops all ten CS syllabus sections with extended teaching, two worked examples per lesson, solved exercises and recall sheets. Use the official papers and timed tests to check understanding and revise mistakes. Exam qualification depends on your performance and the qualifying criteria.</p><div className="gate-actions"><a href="/gate-syllabus-2027.pdf" target="_blank" rel="noreferrer">Read the supplied syllabus PDF ↗</a><External href="https://gate2026.iitg.ac.in/QPs-answer-keys.html">Official marking guidance</External></div></section>
  </>;
}

function Book() {
  useTitle("GATE CS study book", "Read syllabus-mapped GATE CS lessons with methods, worked examples, self-checks and revision progress.");
  const [query,setQuery]=useState("");
  const [progress]=useProgressState("gate",EMPTY_GATE);
  const matching=LESSONS.filter(l=>[l.title,...l.concepts,chapterOf(l.chapter).title].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  useEffect(()=>{ if(window.location.hash)document.getElementById(window.location.hash.slice(1))?.scrollIntoView(); },[]);
  return <><Intro eyebrow="Read / Understand / Recall" title="The GATE CS study book"><p>Read in order or choose a subject. Each lesson moves from the core idea to a method, a worked example and an independent check.</p></Intro><label className="gate-search">Find a topic<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try Bayes, cache, liveness, CIDR…" /></label><p role="status">{matching.length} lessons found</p><nav className="gate-chapter-jump" aria-label="Jump to a subject">{CHAPTERS.map(c=><a key={c.id} href={`#${c.id}`}>{c.number} {c.title}</a>)}</nav>{CHAPTERS.map(c=>{const lessons=matching.filter(l=>l.chapter===c.id);return lessons.length>0&&<section className="gate-section" id={c.id} key={c.id}><div className="gate-section-heading"><div><span className="eyebrow">Section {c.number}</span><h2>{c.title}</h2></div><span>{lessons.filter(l=>progress.lessons[l.id]).length} / {lessons.length} understood</span></div><details className="gate-syllabus"><summary>{c.id==="aptitude"?"Additional preparation topics":"Syllabus coverage"}</summary><p>{c.syllabus}</p></details><ol className="gate-lesson-list">{lessons.map(l=><li key={l.id}><Link to={`/gate/learn/${l.id}`}><span>{progress.lessons[l.id]?"✓":"○"}</span><strong>{l.title}</strong><span>Read lesson →</span></Link></li>)}</ol></section>;})}{matching.length===0&&<p>No matching topics. Try a broader search term.</p>}<References /></>;
}

function References() {
  return <section className="gate-panel"><h2>Go deeper</h2><p>These references support further study. The course notes and practice solutions here are original explanations; the supplied syllabus defines the topic scope.</p><ul className="gate-references"><li>Mathematics: Rosen, <em>Discrete Mathematics and Its Applications</em>; Strang, <em>Introduction to Linear Algebra</em>.</li><li>Digital logic and architecture: Mano & Ciletti, <em>Digital Design</em>; Patterson & Hennessy, <em>Computer Organization and Design</em>.</li><li>C and algorithms: Kernighan & Ritchie, <em>The C Programming Language</em>; Cormen et al., <em>Introduction to Algorithms</em>.</li><li>Theory and compilers: Sipser, <em>Introduction to the Theory of Computation</em>; Aho et al., <em>Compilers: Principles, Techniques, and Tools</em>.</li><li>Operating systems, databases and networks: Silberschatz et al., <em>Operating System Concepts</em> and <em>Database System Concepts</em>; Kurose & Ross, <em>Computer Networking: A Top-Down Approach</em>.</li></ul></section>;
}

function Lesson() {
  const {lessonId}=useParams(); const lesson=lessonOf(lessonId);
  useTitle(lesson?`${lesson.title} · GATE CS`:"Lesson not found");
  const [progress,setProgress]=useProgressState("gate",EMPTY_GATE);
  const [revealed,setRevealed]=useState(false);
  if(!lesson)return <Missing/>;
  const index=LESSONS.indexOf(lesson),chapter=chapterOf(lesson.chapter);
  const examples=SOLUTIONS.filter(s=>s.lesson===lesson.id);
  return <article className="gate-article"><Link className="gate-back" to={`/gate/learn#${chapter.id}`}>← {chapter.title}</Link><Intro eyebrow={`Chapter ${chapter.number} / Lesson ${index+1}`} title={lesson.title}><p className="gate-reading-time">Textbook lesson · Two worked examples · Solved exercises · Official-paper applications</p></Intro><section><h2>Build the idea</h2>{lesson.concepts.map(p=><p key={p}>{p}</p>)}</section><section><h2>A reliable method</h2><ol>{lesson.method.map(p=><li key={p}>{p}</li>)}</ol></section><section className="gate-worked"><span className="eyebrow">Worked example</span><h2>{lesson.example.question}</h2><ol>{lesson.example.steps.map(p=><li key={p}>{p}</li>)}</ol></section><Textbook lesson={lesson}/><section><h2>Where mistakes happen</h2><ul>{lesson.pitfalls.map(p=><li key={p}>{p}</li>)}</ul></section><section className="gate-check"><span className="eyebrow">Close the notes and try</span><h2>{lesson.check.prompt}</h2><button onClick={()=>setRevealed(v=>!v)} aria-expanded={revealed}>{revealed?"Hide explanation":"Check your reasoning"}</button>{revealed&&<p role="status">{lesson.check.answer}</p>}</section>{examples.length>0&&<section><h2>See it in an official paper</h2><ul>{examples.map(s=><li key={`${s.paper}-${s.number}`}><Link to={`/gate/papers/${s.paper}#q${s.number}`}>{PAPERS.find(p=>p.id===s.paper).title} · Q{s.number}: {s.title}</Link></li>)}</ul></section>}<div className="gate-lesson-finish"><label><input type="checkbox" checked={!!progress.lessons[lesson.id]} onChange={e=>{const checked=e.target.checked;setProgress(p=>({...p,lessons:{...p.lessons,[lesson.id]:checked}}));if(checked)recordPractice();}}/> I can explain this and reproduce the example</label><Link to={`/gate/practice?subject=${chapter.id}`}>Practise this subject →</Link></div><nav className="gate-lesson-neighbours" aria-label="Adjacent lessons">{index>0?<Link to={`/gate/learn/${LESSONS[index-1].id}`}>← {LESSONS[index-1].title}</Link>:<span/>}{index<LESSONS.length-1&&<Link to={`/gate/learn/${LESSONS[index+1].id}`}>{LESSONS[index+1].title} →</Link>}</nav></article>;
}

function Explanation({ question:q }) {
  const content=useContent(q.steps?null:`solutions/${q.paperId}`);
  const row=content.rows?.find(r=>r[0]===q.number);
  const guide=q.steps?q:row?unpackSolution(q.paperId,row):null;
  return <div className="gate-explanation"><p><strong>Accepted answer: {displayAnswer(q)}</strong></p>{q.mta&&<p>The official key awards these marks to all candidates, including an unanswered response.</p>}{guide?<><ol>{guide.steps.map(p=><li key={p}>{p}</li>)}</ol><p><strong>Watch out:</strong> {guide.trap}</p>{guide.lesson&&<Link to={`/gate/learn/${guide.lesson}`}>Review: {lessonOf(guide.lesson)?.title} →</Link>}</>:content.error?<><p role="alert">The worked solution could not be loaded. The official accepted answer above remains available.</p><button onClick={content.retry}>Retry worked solution</button></>:<p>Loading the worked solution…</p>}</div>;
}

function Practice() {
  useTitle("GATE CS practice", "Practise original GATE CS question families with subject filters, explanations and scheduled revision.");
  const [subject,setSubject]=useState(()=>new URLSearchParams(window.location.search).get("subject")||"all");
  const [variant,setVariant]=useState(0),[position,setPosition]=useState(0),[value,setValue]=useState(undefined),[checked,setChecked]=useState(false);
  const questions=useMemo(()=>makeMock(`mock-${variant+1}`).questions.filter(q=>subject==="all"||q.chapter===subject),[subject,variant]);
  const q=questions[position%Math.max(1,questions.length)];
  const result=checked&&q?gradeQuestion(q,value):null;
  const reset=()=>{setChecked(false);setValue(undefined);};
  return <><Intro eyebrow="Untimed / Deliberate practice" title="Get the reasoning right."><p>Work one question at a time. Commit to an answer before reading the solution, then retry your mistakes after a break.</p></Intro><div className="gate-filters"><label>Subject<select value={subject} onChange={e=>{setSubject(e.target.value);setPosition(0);reset();}}><option value="all">All subjects</option>{CHAPTERS.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label><label>Parameter set<select value={variant} onChange={e=>{setVariant(Number(e.target.value));setPosition(0);reset();}}>{MOCKS.map((m,i)=><option key={m.id} value={i}>Set {i+1}</option>)}</select></label></div>{q?<section className="gate-question"><div className="gate-question-meta"><span>{chapterOf(q.chapter).title}</span><span>{q.type} · {q.marks} {q.marks===1?"mark":"marks"}</span></div><p className="gate-provenance">Original practice · {position%questions.length+1} of {questions.length} in this selection</p><h2>{q.prompt}</h2><AnswerInput question={q} value={value} onChange={setValue} disabled={checked}/><div className="gate-actions"><button className="gate-primary" disabled={checked||!isAnswered(q,value)||(q.type==="NAT"&&!isValidNumber(value))} onClick={()=>{setChecked(true);recordAnswer(`gate:${q.id}`,`${chapterOf(q.chapter).title}: ${lessonOf(q.lesson).title}`,`/gate/learn/${q.lesson}`,gradeQuestion(q,value).status==="correct");}}>Check answer</button><button onClick={()=>{setPosition(p=>p+1);reset();}}>Next question →</button></div>{result&&<div className={`gate-feedback gate-feedback--${result.status}`} role="status"><strong>{result.status==="correct"?"Correct. Check the reasoning too.":"Review the steps, then try again later."}</strong><Explanation question={q}/></div>}</section>:<p>No practice questions for this selection. Choose another subject.</p>}</>;
}

function Papers() {
  useTitle("GATE CS previous papers 2022–2026", "Open eight official GATE CS master papers and answer keys, attempt their scored answer sheets and study all 520 worked solutions.");
  const [year,setYear]=useState("all");
  return <><Intro eyebrow="Official sources / Five completed exam years" title="Learn from the real papers."><p>GATE CS only. Eight master papers from 2022–2026, including both CS sessions where published. Read original questions and diagrams from the official PDF, then use the companion answer sheet here.</p></Intro><aside className="gate-notice"><p><strong>Coverage:</strong> all 520 questions have official scoring metadata. All {SOLUTIONS.length} questions have original worked explanations, topic links and common mistakes to avoid. Older questions can include topics outside the supplied 2027 list.</p></aside><label className="gate-select">Exam year<select value={year} onChange={e=>setYear(e.target.value)}><option value="all">All five years</option>{[2026,2025,2024,2023,2022].map(y=><option key={y}>{y}</option>)}</select></label><div className="gate-paper-grid">{[...PAPERS].reverse().filter(p=>year==="all"||p.year===Number(year)).map(p=><article className="gate-paper-card" key={p.id}><span className="eyebrow">Official / {p.year}</span><h2>{p.title}</h2><p>65 questions · 100 marks · 180 minutes</p><p>{SOLUTIONS.filter(s=>s.paper===p.id).length} solution walkthroughs · Verified answer key</p><div className="gate-actions"><Link className="gate-primary" to={`/gate/papers/${p.id}`}>Open study companion →</Link><External href={p.paperUrl}>Question PDF</External><External href={p.keyUrl}>Answer key</External></div><small>Source: IIT Guwahati's official GATE archive · checked {p.checked}</small></article>)}</div><Rules/></>;
}

function PaperStudy() {
  const {paperId}=useParams();const paper=PAPERS.find(p=>p.id===paperId);
  const location=useLocation();
  useTitle(paper?`${paper.title} solutions and paper companion`:"Paper not found");
  const [qNo,setQNo]=useState(11);
  useEffect(()=>{
    if(!/^#q(?:[1-9]|[1-5]\d|6[0-5])$/.test(location.hash))return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView({block:"start"});
  },[paperId,location.hash]);
  if(!paper)return <Missing/>;
  const selected=paper.questions.find(q=>q.number===qNo);
  return <><Link className="gate-back" to="/gate/papers">← All official papers</Link><Intro eyebrow="Official paper / Study companion" title={paper.title}><p>Use the master paper's numbering. Its option order can differ from a candidate response sheet. The answer key is authoritative for scoring; the walkthroughs below are original teaching notes.</p><div className="gate-actions"><External href={paper.paperUrl}>Open master question paper</External><External href={paper.keyUrl}>Open official answer key</External><Link className="gate-primary" to={`/gate/test/${paper.id}`}>Take the timed paper →</Link></div></Intro><section className="gate-panel"><h2>Find any question</h2><p>All 65 questions are available in the official PDF. The timed companion accepts and scores every response.</p><div className="gate-actions"><label className="gate-select">Question number<select value={qNo} onChange={e=>setQNo(Number(e.target.value))}>{paper.questions.map(q=><option key={q.id} value={q.number}>Q{q.number} · {q.type} · {q.marks} mark{q.marks===1?"":"s"}</option>)}</select></label><External href={`${paper.paperUrl}#page=${selected.page}`}>Read Q{qNo} in official PDF</External></div><SolutionDetails key={qNo} label={`Show the official answer for Q${qNo}`}><Explanation question={{...selected,paperId:paper.id}}/></SolutionDetails></section><section className="gate-section"><span className="eyebrow">65 / 65 solutions</span><h2>Follow the reasoning.</h2>{SOLUTIONS.filter(s=>s.paper===paper.id).map(s=>{const q=paper.questions.find(q=>q.number===s.number);return <article className="gate-solution" key={s.number} id={`q${s.number}`}><span className="eyebrow">Q{s.number} / {q.type} / {q.marks} mark{q.marks===1?"":"s"}</span><h3>{s.title}</h3><External href={`${paper.paperUrl}#page=${q.page}`}>Read the original question and options</External><SolutionDetails initialOpen={window.location.hash===`#q${s.number}`} label={`Worked solution for Q${s.number}`}><Explanation question={{...q,paperId:paper.id}}/></SolutionDetails></article>;})}</section><p className="gate-provenance">Source: <External href={paper.sourceUrl}>official GATE paper archive</External>. Question text and diagrams are hosted by the organising institute.</p></>;
}

function Mocks() {
  useTitle("Ten GATE CS mock tests", "Take ten original GATE CS practice mocks with 65 questions, 100 marks, an exam timer and detailed answer review.");
  const [progress]=useProgressState("gate",EMPTY_GATE);
  return <><Intro eyebrow="Exam room / Original practice" title="Turn preparation into practice."><p>Ten full-length papers. Each has 15 aptitude marks, 13 engineering mathematics marks and 72 core CS marks. MCQ, MSQ and numerical questions use the official marking model.</p></Intro><aside className="gate-notice"><p>These papers use ten parameter sets across 65 original question families. They rehearse recurring skills and include repeated concepts; they are not ten independently authored official-level papers. Use the five-year official collection to assess real exam difficulty.</p></aside><section className="gate-panel"><h2>Rehearse the exam, from start to submission.</h2><p>A dedicated exam workspace, two sections, five question states, explicit save actions, a numerical keypad and an on-screen scientific calculator. Scores and worked solutions appear after submission.</p><External href={OFFICIAL_MOCKS}>Try the official GATE 2027 mock interface</External></section><Rules/><div className="gate-paper-grid">{MOCKS.map(m=>{const attempt=progress.exams[m.id];const score=attempt?.submittedAt?scorePaper(makeMock(m.id),attempt.responses):null;return <article key={m.id} className="gate-paper-card"><span className="eyebrow">Original practice / Set {m.seed+1}</span><h2>{m.title}</h2><p>{m.description}</p><p>180 minutes · 65 questions · 100 marks</p>{score&&<p className="gate-result-preview">Latest score: {score.score.toFixed(2)} / 100</p>}<Link className="gate-primary" to={`/gate/test/${m.id}`}>{score?"Review result":attempt?"Resume test":"View instructions"} →</Link></article>;})}</div></>;
}

function Test() {
  const {paperId}=useParams();const paper=useMemo(()=>paperOf(paperId),[paperId]);
  const [progress,setProgress,uid]=useProgressState("gate",EMPTY_GATE);
  const attempt=progress.exams[paperId];
  const [error,setError]=useState(""),[ready,setReady]=useState(false);
  useTitle(paper?`${paper.title} · GATE CS test`:"Test not found");
  const { startedAt, submittedAt, deadline } = attempt || {};
  useEffect(() => {
    if (!deadline || submittedAt || !paper) return;
    let timer;
    function checkDeadline() {
      window.clearTimeout(timer);
      const now = Date.now();
      if (now < deadline) {
        timer = window.setTimeout(checkDeadline, Math.min(deadline - now, 2147483647));
        return;
      }
      try { finishAttempt(paper, uid, now, startedAt); }
      catch { setError("Your time is up, but the submission could not be saved. Free some browser storage, then submit again."); }
    }
    checkDeadline();
    window.addEventListener("focus", checkDeadline);
    document.addEventListener("visibilitychange", checkDeadline);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", checkDeadline);
      document.removeEventListener("visibilitychange", checkDeadline);
    };
  }, [deadline, startedAt, submittedAt, paper, uid]);
  if(!paper)return <Missing/>;
  function start(){const now=Date.now();setError("");setProgress(p=>({...p,exams:{...p.exams,[paper.id]:newAttempt(paper,now)}}));}
  if(!attempt)return <><Link className="gate-back" to="/gate/mocks">← Mock tests</Link><Intro eyebrow={paper.kind==="official"?"Official master paper / Timed companion":"Exam room / Timed mock"} title={paper.title}><p>Set aside three uninterrupted hours. The exam opens in a dedicated workspace with a question palette, numerical keypad and scientific calculator.</p></Intro><dl className="gate-preflight-stats"><div><dt>Duration</dt><dd>180 minutes</dd></div><div><dt>Questions</dt><dd>65</dd></div><div><dt>Total marks</dt><dd>100</dd></div><div><dt>Sections</dt><dd>GA + CS</dd></div></dl><section className="gate-panel"><ExamInstructions/></section>{paper.kind==="official"&&<section className="gate-panel"><h2>Keep the official question PDF open.</h2><p>This test provides a scored answer sheet alongside the original paper. You will read questions and diagrams in the PDF and enter responses here.</p><External href={paper.paperUrl}>Open the official question paper</External></section>}<div className="gate-panel"><h2>Ready to begin?</h2><label className="gate-readiness"><input type="checkbox" checked={ready} onChange={e=>setReady(e.target.checked)}/> I have read the instructions and understand that the timer continues when I leave.</label><button className="gate-primary" disabled={!ready} onClick={start}>Start {paper.title} · 180 minutes</button></div></>;
  if(attempt.submittedAt)return <Result paper={paper} attempt={attempt} onRestart={start}/>;
  const expired=Date.now()>=attempt.deadline;
  function updateAttempt(fn){if(Date.now()>=attempt.deadline)return;setProgress(p=>{const current=p.exams[paper.id];if(!current||current.startedAt!==startedAt||current.submittedAt||Date.now()>=current.deadline)return p;return {...p,exams:{...p.exams,[paper.id]:fn(current)}};});}
  function submit(){try {finishAttempt(paper,uid,Date.now(),startedAt);setError("");}catch{setError("The submission could not be saved. Your answers remain here. Check storage availability and try again.");}}
  return <ExamRoom key={`${uid||"guest"}:${attempt.startedAt}`} paper={paper} attempt={attempt} expired={expired} updateAttempt={updateAttempt} submit={submit} error={error}/>;
}

function Result({paper,attempt,onRestart}) {
  const result=scorePaper(paper,attempt.responses),[filter,setFilter]=useState("all"),[restart,setRestart]=useState(false);
  const groups=[...new Set(paper.questions.map(q=>subjectOf(q,paper.id)))].map(chapter=>{const rows=result.rows.filter(r=>subjectOf(r.question,paper.id)===chapter);return {chapter,score:rows.reduce((s,r)=>s+r.score,0),total:rows.reduce((s,r)=>s+r.question.marks,0)};});
  return <><Intro eyebrow="Debrief / Learn from the attempt" title="Your test, explained."><p>{paper.title} · Submitted {new Date(attempt.submittedAt).toLocaleString()} · This practice score is not a prediction of your GATE rank or qualification.</p></Intro><dl className="gate-metrics"><div><dt>Score</dt><dd>{result.score.toFixed(2)} <small>/ {result.total}</small></dd></div><div><dt>Correct</dt><dd>{result.correct}</dd></div><div><dt>Incorrect</dt><dd>{result.incorrect}</dd></div><div><dt>Unanswered</dt><dd>{result.skipped}</dd></div></dl>{result.awarded>0&&<p>{result.awarded} question has an official marks-to-all award; its marks are included regardless of your response.</p>}<section className="gate-panel"><h2>Where to spend your next hour</h2><div className="gate-subject-scores">{groups.map(g=><div key={g.chapter}><strong>{chapterOf(g.chapter)?.title||"CS subject questions"}</strong><span>{g.score.toFixed(2)} / {g.total}</span><meter min={0} max={g.total} value={Math.max(0,g.score)} aria-label={`${g.chapter} score`}/></div>)}</div><p>Revisit explanations for conceptual errors. Rework calculation mistakes without looking at the key. Your answered questions have also been added to the shared revision schedule.</p><Link to="/learning">Open scheduled revision →</Link></section><div className="gate-filters"><label>Question review<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All questions</option><option value="incorrect">Incorrect</option><option value="skipped">Unanswered</option><option value="correct">Correct</option><option value="flagged">Flagged for review</option></select></label></div><div className="gate-review-list">{result.rows.filter(r=>filter==="all"||(filter==="flagged"?attempt.flagged.includes(r.question.id):r.status===filter)).map(r=><details key={r.question.id}><summary><span>Q{r.question.number} · {r.question.type}</span><strong>{r.status}</strong><span>{r.score>0?"+":""}{r.score.toFixed(2)} marks</span></summary><div><h3>{r.question.prompt||`Question ${r.question.number} in the official master paper`}</h3>{paper.paperUrl&&<External href={`${paper.paperUrl}#page=${r.question.page}`}>Read the question in the official PDF</External>}<p>Your response: <strong>{shownResponse(attempt.responses[r.question.id])}</strong></p><Explanation question={{...r.question,paperId:paper.id}}/></div></details>)}</div><div className="gate-actions"><Link to="/gate/mocks">Choose another mock →</Link><Link to="/gate/progress">My progress</Link><button onClick={()=>setRestart(true)}>Retake this paper</button><button onClick={()=>window.print()}>Print this review</button></div>{restart&&<section className="gate-panel"><h2>Start a fresh timed attempt?</h2><p>This replaces the saved attempt for this paper. Your lesson progress and revision history remain. Print the current review first if you want to keep it.</p><div className="gate-actions"><button className="gate-primary" onClick={onRestart}>Replace attempt and start timer</button><button onClick={()=>setRestart(false)}>Keep this result</button></div></section>}</>;
}

function Progress() {
  useTitle("GATE CS progress and mistakes", "Review GATE CS chapter progress, saved test results and questions to retry.");
  const [progress]=useProgressState("gate",EMPTY_GATE);
  const attempts=Object.entries(progress.exams).map(([id,a])=>({paper:paperOf(id),attempt:a})).filter(x=>x.paper);
  const mistakes=attempts.filter(x=>x.attempt.submittedAt).flatMap(({paper,attempt})=>scorePaper(paper,attempt.responses).rows.filter(r=>r.status==="incorrect").map(r=>({...r,paper})));
  return <><Intro eyebrow="Progress / Reflection / Next steps" title="Build on what you know."><p>Mark understanding honestly, study mistakes by subject and return to timed tests after revision.</p></Intro><section className="gate-panel"><h2>Your chapter map</h2><div className="gate-subject-scores">{CHAPTERS.map(c=>{const all=LESSONS.filter(l=>l.chapter===c.id),done=all.filter(l=>progress.lessons[l.id]).length;return <div key={c.id}><Link to={`/gate/learn#${c.id}`}>{c.title}</Link><span>{done} / {all.length} · {percent(done,all.length)}%</span><progress value={done} max={all.length} aria-label={`${c.title} understood`}/></div>;})}</div></section><section className="gate-section"><h2>Saved tests</h2>{attempts.length?<ul className="gate-saved-tests">{attempts.map(({paper,attempt})=><li key={paper.id}><Link to={`/gate/test/${paper.id}`}>{paper.title}</Link><span>{attempt.submittedAt?`${scorePaper(paper,attempt.responses).score.toFixed(2)} / 100`:`In progress · ${clock(remainingSeconds(attempt))} left`}</span><Link to={`/gate/test/${paper.id}`}>{attempt.submittedAt?"Review result":"Resume"} →</Link></li>)}</ul>:<p>No tests yet. <Link to="/gate/mocks">Choose your first mock.</Link></p>}</section><section className="gate-section"><h2>Your mistake notebook</h2><p>Incorrect answers from your latest saved attempt at each paper. Expand a question to revisit its reasoning.</p>{mistakes.length?mistakes.map(({question:q,paper})=><details className="gate-mistake" key={q.id}><summary>{paper.title} · Q{q.number} · {lessonOf(q.lesson)?.title||solutionFor(paper.id,q.number)?.title||"Official paper question"}</summary>{q.prompt&&<p>{q.prompt}</p>}{paper.paperUrl&&<External href={`${paper.paperUrl}#page=${q.page}`}>Read the original question</External>}<Explanation question={{...q,paperId:paper.id}}/></details>):<p>No incorrect test responses recorded. Finish a test to populate this notebook.</p>}<Link to="/learning">Shared revision schedule, account sync and backups →</Link></section></>;
}

export default function GateArcade() {
  return <div className="gate container"><div className="gate-topline"><Link to="/gate" className="gate-brand"><span aria-hidden="true">◎</span> GATE <strong>CS Arcade</strong></Link><span className="gate-edition">2027 study edition</span></div><nav className="gate-nav" aria-label="GATE CS learning navigation"><NavLink to="/gate" end>Overview</NavLink><NavLink to="/gate/learn">Study book</NavLink><NavLink to="/gate/practice">Practice</NavLink><NavLink to="/gate/papers">Past papers</NavLink><NavLink to="/gate/mocks">Mock tests</NavLink><NavLink to="/gate/progress">My progress</NavLink></nav><Routes><Route index element={<Hub/>}/><Route path="learn" element={<Book/>}/><Route path="learn/:lessonId" element={<LessonRoute/>}/><Route path="practice" element={<Practice/>}/><Route path="papers" element={<Papers/>}/><Route path="papers/:paperId" element={<PaperRoute/>}/><Route path="mocks" element={<Mocks/>}/><Route path="test/:paperId" element={<TestRoute/>}/><Route path="progress" element={<Progress/>}/><Route path="*" element={<Missing/>}/></Routes><footer className="gate-footnote"><span>Read with curiosity. Practise with purpose.</span><Link to="/learning">Learning tools →</Link></footer></div>;
}
function LessonRoute(){const {lessonId}=useParams();return <Lesson key={lessonId}/>;}
function TestRoute(){const {paperId}=useParams();return <Test key={paperId}/>;}

function PaperRoute(){const {paperId}=useParams();return <PaperStudy key={paperId}/>;}
