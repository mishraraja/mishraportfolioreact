import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import questions from "../data/interview/questions.json";
import catalog from "../data/interview/catalog.json";
import { useJavaProgress } from "../progress";
import { useTitle } from "../../dsa/useTitle";
import { CodeBlock } from "../../dsa/components/CodeBlock";
import { rich } from "../../dsa/engine/views/format";
import { rememberLearning } from "../../learning/progressStore";
import { useReadingFocus } from "../../hooks/useReadingFocus";
import "./InterviewBank.css";

const searchText = q => `${q.title} ${q.simple} ${q.answer} ${q.followUp} ${q.example || ""}`.toLowerCase();
const indexed = questions.map(q => ({ ...q, searchText: searchText(q) }));

export default function InterviewBank() {
  useTitle("Java & Spring Boot interview questions", "Study 231 Java and Spring Boot interview questions in learning order, with plain-language explanations, interview answers, code examples and saved progress.");
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { learned, toggleConcept, visit } = useJavaProgress();
  const [query, setQuery] = useState("");
  const [chapter, setChapter] = useState("all");
  const [unfinished, setUnfinished] = useState(false);
  const [view, setView] = useState("simple");
  const internalSelection = useRef(false);
  const [readerRef, revealReader] = useReadingFocus();
  const term = useDeferredValue(query.trim().toLowerCase());
  const tokens = useMemo(() => term.split(/\s+/).filter(Boolean), [term]);
  const visible = indexed.filter(q => (chapter === "all" || q.chapter === chapter) && (!unfinished || !learned(q.id)) && tokens.every(token => q.searchText.includes(token)));
  const selected = visible.find(q => "#" + q.id === hash) || visible[0];
  const index = selected ? visible.findIndex(q => q.id === selected.id) : -1;
  const completed = questions.filter(q => learned(q.id)).length;
  const currentChapter = catalog.chapters.find(c => c.id === selected?.chapter);

  useEffect(() => {
    if (!selected) return;
    const href = "/java/interview#" + selected.id;
    visit(href);
    rememberLearning(href, selected.title);
  }, [selected, visit]);
  useEffect(() => {
    if (!hash) return;
    if (!internalSelection.current) { setQuery(""); setChapter("all"); setUnfinished(false); setView("simple"); }
    internalSelection.current = false;
    revealReader();
  }, [hash, revealReader]);

  function choose(question) {
    if (!question) return;
    setView("simple");
    revealReader();
    internalSelection.current = hash !== "#" + question.id;
    navigate("/java/interview#" + question.id, { replace: true });
  }
  function chooseChapter(id) { setChapter(id); setView("simple"); }
  function markUnderstood() {
    const id = selected.id;
    if (unfinished && !learned(id)) choose(visible[index+1] || visible[index-1]);
    toggleConcept(id);
  }

  return <article className="interview-bank">
    <header className="learn__head"><span className="eyebrow">Java Arcade · Interview practice</span><h1 className="arcade-title">Understand it. Then explain it.</h1><p className="arcade-lede">{questions.length} questions in learning order. Start with Java fundamentals, then work through Spring Boot, APIs, persistence and production scenarios.</p><p className="interview-bank__progress">{completed} / {questions.length} understood · {catalog.chapters.length} chapters</p></header>
    <div className="interview-bank__filters">
      <label>Search interview questions<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Try constructor, transactions, JWT…" /></label>
      <label>Chapter<select value={chapter} onChange={e => chooseChapter(e.target.value)}><option value="all">All chapters, in learning order</option>{catalog.chapters.map(c => <option key={c.id} value={c.id}>{String(c.order).padStart(2,"0")} · {c.title}</option>)}</select></label>
      <label className="interview-bank__unfinished"><input type="checkbox" checked={unfinished} onChange={e => setUnfinished(e.target.checked)} /> Not understood yet</label>
    </div>
    <p role="status" className="interview-bank__results">{visible.length} {visible.length === 1 ? "question" : "questions"}{term ? ` matching “${query}”` : " in this view"}</p>
    {selected ? <div className="interview-bank__layout">
      <nav className="interview-bank__questions" aria-label="Interview question list"><ol>{visible.map(q => <li key={q.id}><button type="button" aria-current={selected.id === q.id ? "step" : undefined} onClick={() => choose(q)}><span>{String(q.order).padStart(3,"0")}</span><span>{q.title}{learned(q.id) && <small>Understood</small>}</span></button></li>)}</ol></nav>
      <section id={selected.id} ref={readerRef} className="interview-reader" tabIndex={-1} aria-labelledby="interview-question-title" data-reading-workspace>
        <header><span className="eyebrow">{currentChapter.order} / {catalog.chapters.length} · {currentChapter.title}</span><h2 id="interview-question-title">{selected.title}</h2></header>
        <div className="interview-reader__tabs" role="tablist" aria-label="Answer view">{[["simple","In plain words"],["answer","Interview answer"]].map(([id,label]) => <button key={id} id={"interview-tab-"+id} role="tab" aria-selected={view === id} aria-controls="interview-answer-panel" tabIndex={view === id ? 0 : -1} onClick={() => { setView(id); revealReader(); }} onKeyDown={event => { if (!["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return; event.preventDefault(); const next = event.key === "Home" ? "simple" : event.key === "End" ? "answer" : view === "simple" ? "answer" : "simple"; setView(next); document.getElementById("interview-tab-"+next)?.focus({preventScroll:true}); const body=readerRef.current?.querySelector("[data-reading-content]"); if(body) body.scrollTop=0; }}>{label}</button>)}</div>
        <div id="interview-answer-panel" className="interview-reader__body" role="tabpanel" tabIndex={0} aria-labelledby={"interview-tab-"+view} data-reading-content key={selected.id+view}>
          {view === "simple" ? <><h3>The idea</h3><p>{rich(selected.simple)}</p><button className="interview-reader__answer-link" onClick={() => { setView("answer"); revealReader(); }}>See how to answer in an interview →</button></> : <><h3>A concise answer</h3><p>{rich(selected.answer)}</p>{selected.example && <div className="interview-reader__example"><h3>Example to trace</h3><CodeBlock code={selected.example} lang={selected.lang || "java"} /></div>}<aside className="interview-reader__followup"><h3>Be ready for this follow-up</h3><p>{rich(selected.followUp)}</p></aside>{selected.note && <p className="interview-reader__note"><strong>Version / behavior note:</strong> {selected.note}</p>}</>}
        </div>
        <footer className="interview-reader__controls"><button className="interview-reader__understood" aria-pressed={learned(selected.id)} onClick={markUnderstood}>{learned(selected.id) ? "✓ Understood" : "Mark understood"}</button><div><button disabled={index === 0} onClick={() => choose(visible[index-1])}>← Previous</button><span>{index + 1} / {visible.length}</span><button disabled={index === visible.length-1} onClick={() => choose(visible[index+1])}>Next →</button></div></footer>
      </section>
    </div> : <div className="interview-bank__empty"><h2>No questions match this view.</h2><p>Try fewer words, another chapter, or include questions you already understand.</p><button onClick={() => { setQuery(""); setChapter("all"); setUnfinished(false); }}>Clear filters</button></div>}
    <details className="interview-bank__sources"><summary>Study scope and references</summary><p>Use the plain explanation to understand the idea, then practise the answer aloud and discuss the trade-off. Examples use Java 17 and Spring Boot 3 conventions unless another version is stated; code excerpts may need imports and a surrounding class. Version notes distinguish newer Java and Spring behavior.</p><ul><li><a href="https://docs.oracle.com/javase/specs/jls/se25/html/jls-12.html">Java language specification: execution and initialization</a></li><li><a href="https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/HashMap.html">Java collections contracts</a></li><li><a href="https://docs.spring.io/spring-boot/reference/features/external-config.html">Spring Boot configuration</a></li><li><a href="https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html">Spring transaction boundaries and rollback rules</a></li><li><a href="https://www.postgresql.org/docs/current/transaction-iso.html">PostgreSQL transaction isolation</a></li></ul></details>
  </article>;
}
