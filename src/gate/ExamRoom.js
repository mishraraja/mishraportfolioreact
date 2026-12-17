import { WindowControls } from "../components/ui/WindowControls";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { useLockBodyScroll } from "../hooks/useLockBodyScroll";
import AnswerInput from "./AnswerInput";
import { isAnswered, isValidNumber } from "./questions";
import { calculate } from "./calculator";

export const OFFICIAL_MOCKS="https://gate2027.iitm.ac.in/mock_test_links";
const STATES=[
  ["not-visited","Not visited"],
  ["not-answered","Not answered"],
  ["answered","Answered"],
  ["review","Marked for review"],
  ["answered-review","Answered & marked for review"],
];
const time=n=>`${Math.floor(n/3600)}:${String(Math.floor(n/60)%60).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`;
const sectionOf=q=>q.number<=10?"ga":"cs";
const sectionName=id=>id==="ga"?"General Aptitude":"Computer Science & IT";
const equal=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
const visitedIds=attempt=>new Set([...(attempt.visited||[]),...Object.keys(attempt.responses),...attempt.flagged]);
export function questionState(q,attempt,visited=visitedIds(attempt)) {
  const answered=isAnswered(q,attempt.responses[q.id]),flagged=attempt.flagged.includes(q.id);
  return flagged?(answered?"answered-review":"review"):answered?"answered":visited.has(q.id)?"not-answered":"not-visited";
}
export function StatusLegend({ counts }) {
  return <ul className="gate-status-legend" aria-label="Question status legend">{STATES.map(([id,label])=><li key={id}><span className="gate-status-symbol" data-state={id} aria-hidden="true">{counts?counts[id]:id==="answered-review"?"✓":""}</span><span>{label}</span></li>)}</ul>;
}
export function ExamInstructions() {
  return <div className="gate-exam-instructions"><h2>Know your exam screen</h2><ol><li>The paper has 65 questions, 100 marks and a single 180-minute timer. Switch between General Aptitude and Computer Science at any time.</li><li><strong>Save & Next</strong> saves the current response and opens the next question. <strong>Mark for Review & Next</strong> saves it, marks it for review and moves on. Saved answers marked for review are evaluated.</li><li>Jumping through the question palette or changing sections does <strong>not</strong> save the current draft. Clear Response removes a saved answer.</li><li>MCQ: choose one option. A wrong answer deducts one-third of the question's marks. MSQ: select all correct options, with no partial marks. MSQ and NAT have no negative marking.</li><li>Use the on-screen keypad for numerical answers. Keyboard entry is also available here for accessibility. Use the scientific calculator for rough calculations.</li><li>The timer continues when you leave or close this page. At zero, saved responses are submitted automatically. A draft that has not been saved is not scored.</li></ol><StatusLegend/><p>This is an independent scored practice environment. Try the <a href={OFFICIAL_MOCKS} target="_blank" rel="noreferrer">official GATE 2027 mock interface ↗</a> to familiarise yourself with the official software; its features may differ.</p></div>;
}

function Calculator({ cache }) {
  const [expression,setExpression]=useState(()=>cache.current?.expression||""),[result,setResult]=useState(()=>cache.current?.result||"0"),[error,setError]=useState(""),[degrees,setDegrees]=useState(()=>cache.current?.degrees??true),[memory,setMemory]=useState(()=>cache.current?.memory||0);
  useEffect(()=>{cache.current={expression,result,degrees,memory};},[cache,expression,result,degrees,memory]);
  function evaluate(){try{const value=calculate(expression,degrees);setResult(String(value));setError("");return value;}catch(e){setError(e.message);return null;}}
  function press(key){
    setError("");
    if(key==="="){evaluate();return;}
    if(key==="AC"){setExpression("");setResult("0");return;}
    if(key==="⌫"){setExpression(s=>s.slice(0,-1));return;}
    if(key==="MC"){setMemory(0);return;}
    if(key==="MR"){setExpression(s=>(s+`(${memory})`).slice(0,240));return;}
    if(key==="M+"){const n=evaluate();if(n!==null&&Number.isFinite(memory+n))setMemory(m=>m+n);return;}
    if(key==="1/x"||key==="x²"){setExpression(s=>(key==="1/x"?`1/(${s||result})`:`(${s||result})^2`).slice(0,240));return;}
    const insert={"×":"*","÷":"/","xʸ":"^","√":"sqrt(","π":"pi","sin":"sin(","cos":"cos(","tan":"tan(","asin":"asin(","acos":"acos(","atan":"atan(","ln":"ln(","log":"log(","exp":"exp(","n!":"!","Ans":`(${result})`}[key]??key;
    setExpression(s=>(s+insert).slice(0,240));
  }
  return <div className="gate-calculator"><p className="gate-tool-note">Independent practice calculator. Use explicit × between values. Check DEG / RAD before trigonometry.</p><label className="gate-calculator-expression">Expression<input autoComplete="off" spellCheck={false} maxLength={240} value={expression} onChange={e=>setExpression(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();evaluate();}}}/></label><output className="gate-calculator-result" aria-label="Calculator result">{result}</output>{error&&<p className="gate-error" role="alert">{error}</p>}<div className="gate-calculator-mode"><label>Angle unit<select value={degrees?"deg":"rad"} onChange={e=>setDegrees(e.target.value==="deg")}><option value="deg">Degrees (DEG)</option><option value="rad">Radians (RAD)</option></select></label><span>Memory: {Number(memory.toPrecision(10))}</span></div><div className="gate-calculator-keys">{["sin","cos","tan","(",")","asin","acos","atan","π","e","ln","log","exp","√","xʸ","MC","MR","M+","AC","⌫","7","8","9","÷","n!","4","5","6","×","x²","1","2","3","-","1/x","0",".","Ans","+","="].map(k=><button type="button" key={k} onClick={()=>press(k)} aria-label={k==="⌫"?"Calculator backspace":k==="="?"Calculate":undefined}>{k}</button>)}</div></div>;
}

// Keep ticking state local so the question, palette and progress store stay idle.
function Countdown({ deadline, compact = false }) {
  const [seconds, setSeconds] = useState(() => Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
  useEffect(() => {
    let timer;
    function tick() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const ms = deadline - Date.now();
      setSeconds(Math.max(0, Math.ceil(ms / 1000)));
      if (ms > 0) timer = window.setTimeout(tick, ms % 1000 || 1000);
    }
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => { window.clearTimeout(timer); document.removeEventListener("visibilitychange", tick); };
  }, [deadline]);
  if (compact) return <strong>{time(seconds)}</strong>;
  return <>
    <div className={`gate-timer ${seconds<=600?"gate-timer--urgent":""}`} role="timer" aria-label="Time remaining" aria-live="off">
      <small>Time left</small><strong>{time(seconds)}</strong>
    </div>
    <p className="sr-only" role="status">{seconds<=300?"Five minutes or less remain.":"The test is in progress."}</p>
  </>;
}

// Native modal dialogs keep the portfolio behind the exam out of the tab order.
// A portal also isolates the exam display from the visitor's portfolio palette.
function Modal({ className, label, onClose, children, initialFocus }) {
  const dialog=useRef(null);
  useLockBodyScroll(true);
  useLayoutEffect(()=>{
    const node=dialog.current,previous=document.activeElement;
    if(node.showModal)node.showModal();else node.setAttribute("open","");
    initialFocus?.current?.focus();
    return ()=>{if(node.open&&node.close)node.close();if(previous?.isConnected)previous.focus({preventScroll:true});};
  },[initialFocus]);
  return createPortal(<dialog ref={dialog} className={className} aria-label={label} onKeyDown={e=>e.stopPropagation()} onCancel={e=>{e.preventDefault();onClose?.();}}>{children}</dialog>,document.body);
}

export default function ExamRoom({ paper, attempt, expired, updateAttempt, submit, error }) {
  const q=paper.questions[attempt.cursor]||paper.questions[0];
  const [draft,setDraft]=useState({id:q.id,value:attempt.responses[q.id]});
  const [tool,setTool]=useState(null),[display,setDisplay]=useState("light"),[palette,setPalette]=useState(false),[filter,setFilter]=useState("section"),[notice,setNotice]=useState("");
  const [wide,setWide]=useState(false), [large,setLarge]=useState(false);
  useEffect(()=>{
    const existing=document.fullscreenElement;
    return ()=>{if(!existing && document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});};
  },[]);
  const heading=useRef(null),toolClose=useRef(null),toolTrigger=useRef(null),calculatorCache=useRef(null);
  const value=draft.id===q.id?draft.value:attempt.responses[q.id];
  const dirty=!equal(value,attempt.responses[q.id]),valid=q.type!=="NAT"||!value||isValidNumber(value);
  const section=sectionOf(q);
  const visited=visitedIds(attempt);
  visited.add(q.id);
  const counts=Object.fromEntries(STATES.map(([id])=>[id,0]));
  paper.questions.forEach(item=>counts[questionState(item,attempt,visited)]++);
  const answered=counts.answered+counts["answered-review"];
  useLayoutEffect(() => {
    const title = heading.current;
    title?.focus({ preventScroll: true });
    const stage = title?.closest(".gate-exam-stage");
    if (stage && stage.scrollTop > 0) stage.scrollTop = 0;
  }, [q.id]);
  useEffect(()=>{
    function leave(e){e.preventDefault();e.returnValue="";}
    window.addEventListener("beforeunload",leave);return()=>window.removeEventListener("beforeunload",leave);
  },[]);
  useEffect(()=>{
    if(tool){toolClose.current?.focus();return undefined;}
    toolTrigger.current?.focus();return undefined;
  },[tool]);
  function openTool(name,e){toolTrigger.current=e?.currentTarget||null;setTool(name);}
  function navigate(index){
    const target=paper.questions[index];
    if(!target||expired||Date.now()>=attempt.deadline)return;
    setNotice(dirty?`Unsaved changes to question ${q.number} were discarded. Use a save button to commit a response.`:"");
    setDraft({id:target.id,value:attempt.responses[target.id]});
    updateAttempt(a=>({...a,cursor:index,visited:[...new Set([...visitedIds(a),q.id,target.id])]}));
    setPalette(false);
  }
  function save(review=false,advance=true){
    if(!valid||expired||Date.now()>=attempt.deadline)return;
    const index=advance?Math.min(attempt.cursor+1,paper.questions.length-1):attempt.cursor,target=paper.questions[index];
    updateAttempt(a=>({...a,cursor:index,responses:{...a.responses,[q.id]:value??(q.type==="NAT"?"":[])},flagged:review?[...new Set([...a.flagged,q.id])]:a.flagged.filter(id=>id!==q.id),visited:[...new Set([...visitedIds(a),q.id,target.id])]}));
    setDraft({id:target.id,value:target.id===q.id?value:attempt.responses[target.id]});
    setNotice(`Question ${q.number}: ${isAnswered(q,value)?"answer saved":"saved without an answer"}${review?" and marked for review":""}.${advance&&index===attempt.cursor?" You have reached the last question. Review your answers or submit when ready.":""}`);
  }
  function clear(){if(expired||Date.now()>=attempt.deadline)return;setDraft({id:q.id,value:q.type==="NAT"?"":[]});updateAttempt(a=>({...a,responses:{...a.responses,[q.id]:q.type==="NAT"?"":[]},visited:[...new Set([...visitedIds(a),q.id])]}));setNotice(`Question ${q.number}: response cleared.`);}
  const shown=paper.questions.filter(item=>filter==="all"||filter==="section"&&sectionOf(item)===section||filter==="unanswered"&&!isAnswered(item,attempt.responses[item.id])||filter==="review"&&attempt.flagged.includes(item.id));
  const marked=counts.review+counts["answered-review"];
  return <Modal className="gate gate-exam-stage" label={`${paper.title} exam workspace`} initialFocus={heading}>
    <div className="gate-exam" data-display={display} data-wide={wide} data-large={large}>
      <header className="gate-cbt-header"><div className="gate-cbt-brand"><span aria-hidden="true">◎</span><div><strong>GATE CS <span>Practice examination</span></strong><h1>{paper.title}</h1></div></div><Countdown deadline={attempt.deadline}/></header>
      <div className="gate-cbt-toolbar"><span>{paper.kind==="official"?"Official paper companion":"Original practice paper"} · 65 questions · 100 marks</span><div><label>Exam display<select value={display} onChange={e=>setDisplay(e.target.value)}><option value="light">Light</option><option value="dark">Dark</option></select></label><button aria-pressed={large} aria-label="Larger question text" onClick={()=>setLarge(v=>!v)}>{large?"A−":"A+"}</button>
        <button className="cbt-width" aria-expanded={!wide} onClick={()=>setWide(v=>!v)}>{wide?"Show palette":"Hide palette"}</button>
        {document.fullscreenEnabled&&<button onClick={async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{setNotice("Full screen unavailable. Your timer continues.");}}}>Full screen</button>}
        <button onClick={e=>openTool("instructions",e)}>Instructions</button><button onClick={e=>openTool("paper",e)}>Question paper</button><button className="gate-calculator-toggle" onClick={e=>openTool("calculator",e)}><span aria-hidden="true">▦</span> Calculator</button><button onClick={e=>openTool("leave",e)}>Leave exam</button></div></div>
      <div className="gate-cbt-layout"><div className="gate-cbt-main"><nav className="gate-exam-sections" aria-label="Exam sections">{["ga","cs"].map(id=>{const qs=paper.questions.filter(item=>sectionOf(item)===id),n=qs.filter(item=>isAnswered(item,attempt.responses[item.id])).length;return <button key={id} aria-current={section===id?"page":undefined} disabled={expired} onClick={()=>navigate(paper.questions.indexOf(qs[0]))}><span>{sectionName(id)}</span><small>{n} / {qs.length} answered</small></button>;})}<button className="gate-mobile-palette-toggle" aria-expanded={palette} onClick={()=>setPalette(v=>!v)}>Questions {palette?"−":"+"}</button></nav>
        <section className="gate-question gate-cbt-question" aria-label={`Question ${q.number}`}><div className="gate-question-meta"><strong>Question {q.number} / 65</strong><div><span>{q.type}</span><span>Marks: <b>+{q.marks}</b></span><span>Negative: <b>{q.type==="MCQ"?`−${(q.marks/3).toFixed(2)}`:"0"}</b></span></div></div><div className="gate-question-content" key={q.id}><p className="gate-cbt-subject">{sectionName(section)}</p><h2 ref={heading} tabIndex={-1}>{q.prompt||`Read question ${q.number} in the official master paper.`}</h2>{paper.kind==="official"&&<div className="gate-official-question"><p>Read the exact wording, figures and options in the official master paper, then enter your response here.</p><a href={`${paper.paperUrl}#page=${q.page}`} target="_blank" rel="noreferrer">Open Q{q.number} in the official PDF ↗</a></div>}<AnswerInput key={q.id} exam question={q} value={value} onChange={v=>setDraft({id:q.id,value:v})} disabled={expired}/><p className="gate-save-state">{dirty?"Response changed — use a save button to commit it.":isAnswered(q,value)?"Saved response. You can change it and save again.":"No saved response for this question."}</p></div></section>
        <div className="gate-cbt-feedback" role="status">{notice||"Use Save & Next to save an answer. Palette navigation does not save changes."}</div>
        <footer className="gate-cbt-actions"><div><button className="gate-review-next" disabled={expired||!valid} onClick={()=>save(true)}>Mark for Review & Next</button><button disabled={expired} onClick={clear}>Clear Response</button></div><div><button disabled={attempt.cursor===0||expired} onClick={()=>navigate(attempt.cursor-1)}>Previous</button><button className="gate-primary gate-save-next" disabled={expired||!valid} onClick={()=>save()}>Save & Next</button></div></footer>
      </div><aside className={`gate-palette ${palette?"gate-palette--open":""}`} aria-label="Exam question navigator"><div className="gate-candidate">{palette&&<WindowControls title="question navigator" onClose={()=>{setPalette(false);heading.current?.focus({preventScroll:true});}}/>}<span aria-hidden="true">CS</span><div><strong>Candidate</strong><small>GATE CS practice session</small></div></div><StatusLegend counts={counts}/><div className="gate-palette-heading"><h2>Question palette</h2><label className="sr-only" htmlFor="gate-palette-filter">Show questions</label><select id="gate-palette-filter" value={filter} onChange={e=>setFilter(e.target.value)}><option value="section">Current section</option><option value="all">All questions</option><option value="unanswered">Unanswered</option><option value="review">Marked for review</option></select></div><progress className="cbt-progress" value={answered} max="65" aria-label="Saved responses"/><p className="gate-palette-section">{filter==="section"?sectionName(section):`${shown.length} questions`}</p><div className="gate-question-buttons">{shown.map(item=>{const state=questionState(item,attempt,visited),label=STATES.find(([id])=>id===state)[1].toLowerCase();return <button key={item.id} data-state={state} data-answered={isAnswered(item,attempt.responses[item.id])} data-flagged={attempt.flagged.includes(item.id)} aria-current={q.id===item.id?"step":undefined} aria-label={`Question ${item.number}, ${label}`} disabled={expired} onClick={()=>navigate(paper.questions.indexOf(item))}>{item.number}{state==="answered-review"&&<small aria-hidden="true">✓</small>}</button>;})}</div>{shown.length===0&&<p className="gate-empty-palette">No questions in this view.</p>}<div className="gate-palette-submit"><span>{answered} / 65 answered · {marked} marked</span><small>Saved answers marked for review are evaluated.</small></div></aside></div>
      <footer className="gate-session-footer"><span>{answered} / 65 answered · {65-answered} unanswered</span><button className="gate-primary" onClick={e=>openTool("submit",e)}>Review & submit</button></footer>
      {error&&<p role="alert" className="gate-error gate-exam-error">{error}</p>}
      {tool&&<Modal className={`gate gate-exam-tool gate-exam-tool--${tool}`} label={tool==="submit"?"Confirm test submission":tool==="calculator"?"Scientific calculator":tool==="paper"?"Question paper overview":tool==="leave"?"Leave timed exam":"Exam instructions"} initialFocus={toolClose} onClose={()=>setTool(null)}><div className="gate-tool-shell" data-display={display}><header className="gate-tool-heading"><WindowControls title="exam tool" closeRef={toolClose} onClose={()=>setTool(null)} /><h2>{tool==="submit"?"Review before you submit":tool==="calculator"?"Scientific calculator":tool==="paper"?"Question paper":tool==="leave"?"Leave this exam?":"Exam instructions"}</h2></header><div className="gate-tool-content">
        {tool==="calculator"&&<Calculator cache={calculatorCache}/>}{tool==="instructions"&&<ExamInstructions/>}
        {tool==="leave"&&<><p>Your saved responses will be available when you resume. The timer keeps running. If time expires while you are away, your saved responses are submitted when you return.</p>{dirty&&<div className="gate-unsaved-warning"><strong>Question {q.number} has unsaved changes.</strong><p>Save this response before leaving if you want to keep it.</p><button disabled={!valid||expired} onClick={()=>save(attempt.flagged.includes(q.id),false)}>Save current response</button></div>}<div className="gate-submit-actions"><button onClick={()=>setTool(null)}>Keep working</button><Link className="gate-primary" to="/gate/mocks">Leave and keep timer running</Link></div></>}
        {tool==="paper"&&<><p>Choose a question to return to the exam. Your current draft is saved only by a save button.</p><ol className="gate-paper-overview">{paper.questions.map((item,i)=><li key={item.id}><button onClick={()=>{navigate(i);setTool(null);}}><span>Q{item.number} · {item.type} · {item.marks} mark{item.marks===1?"":"s"}</span><strong>{item.prompt||`Question ${item.number} in the official master paper`}</strong></button></li>)}</ol></>}
        {tool==="submit"&&<><p className="gate-submit-time">Time remaining: <Countdown deadline={attempt.deadline} compact/></p><StatusLegend counts={counts}/><table className="gate-submit-table"><caption>Section summary of saved responses</caption><thead><tr><th scope="col">Section</th><th scope="col">Answered</th><th scope="col">Unanswered</th><th scope="col">Review</th></tr></thead><tbody>{["ga","cs"].map(id=>{const qs=paper.questions.filter(item=>sectionOf(item)===id),n=qs.filter(item=>isAnswered(item,attempt.responses[item.id])).length;return <tr key={id}><th scope="row">{sectionName(id)}</th><td>{n}</td><td>{qs.length-n}</td><td>{qs.filter(item=>attempt.flagged.includes(item.id)).length}</td></tr>;})}</tbody></table>{dirty&&<div className="gate-unsaved-warning" role="alert"><strong>Question {q.number} has unsaved changes.</strong><p>Submit uses the last saved response. Save this change first if you want it evaluated.</p><button disabled={!valid||expired} onClick={()=>save(attempt.flagged.includes(q.id),false)}>Save current response</button></div>}<p>{65-answered} unanswered question{65-answered===1?"":"s"} will score zero{paper.kind==="official"?", except official marks-to-all awards":""}. Saved answers marked for review will be scored. Submission ends this attempt and reveals the solutions.</p><div className="gate-submit-actions"><button onClick={()=>setTool(null)}>Keep working</button><button className="gate-primary" onClick={submit}>{dirty?"Submit saved answers only":"Submit test now"}</button></div></>}
      </div></div></Modal>}
    </div>
  </Modal>;
}
