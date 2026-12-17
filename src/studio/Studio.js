import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { useTitle } from "../dsa/useTitle";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useScrollLocked } from "../hooks/useLockBodyScroll";
import { getProgress, progressOwner, useLearningRevision } from "../learning/progressStore";
import { recordAnswer } from "../learning/storage";
import Diagram from "./Diagram";
import scenes from "./scenes.json";
import "./Studio.css";

const number = n => String(n).padStart(2, "0");
const href = scene => "/"+scene.area+"/visual/"+scene.id;
const keyFor = scene => "studio:" + scene.id;

function Player({ scene }) {
  const [branch,setBranch] = useState(false);
  const [index,setIndex] = useState(0);
  const [playing,setPlaying] = useState(false);
  const [manual,setManual] = useState(false);
  const [voice,setVoice] = useState(false);
  const [rate,setRate] = useState(1);
  const [answer,setAnswer] = useState(null);
  const [notice,setNotice] = useState("");
  const [visible,setVisible] = useState(!document.hidden);
  const stage = useRef(null);
  const reduced = useReducedMotion();
  const locked = useScrollLocked();
  const synth = window.speechSynthesis;
  const steps = [...scene.steps, ...(branch ? scene.alternate : scene.normal)];
  const step = steps[index];
  const [from,to,title,description,trace] = step;
  const last = index === steps.length - 1;
  const [question,options,correct,reason] = scene.quiz;
  const active = visible && !locked;
  useEffect(()=>{
    let inView=true;
    const sync=()=>setVisible(inView && !document.hidden);
    const observer=window.IntersectionObserver && new IntersectionObserver(([entry])=>{
      inView=entry.isIntersecting;
      sync();
    });
    observer?.observe(stage.current);
    document.addEventListener("visibilitychange",sync);
    return ()=>{observer?.disconnect();document.removeEventListener("visibilitychange",sync);};
  },[]);
  useEffect(()=>{ if(reduced) setPlaying(false); },[reduced]);
  useEffect(()=>{
    if (!active || !playing) return;
    function advance(){
      if(last) setPlaying(false);
      else setIndex(i=>i+1);
    }
    if(voice && synth){
      const utterance = new SpeechSynthesisUtterance(title + ". " + description);
      utterance.rate=rate;
      utterance.lang="en-IN";
      utterance.onend=advance;
      utterance.onerror=()=>{setVoice(false);setNotice("Voice unavailable. Continuing with captions.");};
      synth.speak(utterance);
      return ()=>{utterance.onend=null;utterance.onerror=null;synth.cancel();};
    }
    const timer=setTimeout(advance,Math.max(5500, description.split(" ").length*360)/rate);
    return ()=>clearTimeout(timer);
  },[active,playing,voice,synth,title,description,rate,last]);
  function seek(n){setManual(true);setPlaying(false);setNotice("");setIndex(n);}
  function inspect(i){
    const n=steps.findIndex(([a,b])=>b===i||a===i);
    if(n>=0) seek(n);
    else setNotice(scene.nodes[i]+" is bypassed in this scenario.");
  }
  function change(){
    setBranch(!branch);
    seek(scene.steps.length);
    setNotice("");
  }
  function respond(i){
    setPlaying(false);
    setManual(false);setAnswer(i);
    const saved=recordAnswer(keyFor(scene),scene.title,href(scene),i===correct);
    setNotice(saved?"Added to your revision schedule.":"Your answer could not be saved.");
  }
  return <>
    <div className="orbit-title">
      <div><span className="orbit-tag">{scene.track}</span><h1>{scene.title}</h1><p>{scene.summary}</p></div>
      <button className="orbit-switch" aria-pressed={branch} onClick={change}><i/>{scene.change}</button>
    </div>
    <div ref={stage} className="orbit-stage">
      <div className="orbit-field">
        <div className="orbit-meta"><span>{branch?"Alternate path":"Main path"}</span><span>{scene.nodes[from]} → {scene.nodes[to]}</span></div>
        <Diagram scene={scene} step={step} onPick={inspect} visible={active && (playing||manual)} repeat={playing} speed={rate}/>
        <div className="orbit-trace"><span aria-hidden="true">❯</span> {trace}</div>
      </div>
      <section className="orbit-script" aria-label="Walkthrough">
        <span className="orbit-tag">Step {number(index+1)} / {number(steps.length)}</span>
        <div className="orbit-ticks">{steps.map((item,i)=><button key={i} aria-label={"Step "+(i+1)+": "+item[2]} title={item[2]} aria-current={index===i?"step":undefined} data-done={i<=index} onClick={()=>seek(i)}/>)}</div>
        <div className="orbit-text" aria-live={playing?"off":"polite"}><h2>{title}</h2><p>{description}</p></div>
        <div className="orbit-controls">
          <button disabled={!index} onClick={()=>seek(index-1)} aria-label="Previous step">←</button>
          <button className="orbit-primary" onClick={()=>{setManual(false);if(last&&!playing)setIndex(0);setPlaying(!playing);}}>{playing?"Ⅱ  Pause":last?"↻  Replay":"▶  Play"}</button>
          <button disabled={last} onClick={()=>seek(index+1)} aria-label="Next step">→</button>
        </div>
        <div className="orbit-tools">
          {synth && window.SpeechSynthesisUtterance && <label><input type="checkbox" checked={voice} onChange={e=>setVoice(e.target.checked)}/> Narrate on play</label>}
          <select aria-label="Playback speed" value={rate} onChange={e=>setRate(Number(e.target.value))}>{[0.75,1,1.25,1.5].map(n=><option key={n} value={n}>{n}×</option>)}</select>
        </div>
      </section>
    </div>
    <div className="orbit-note" role="status">{notice||"Select a component to jump to its first step. Switch the scenario to compare outcomes."}</div>
    <section className="orbit-quiz">
      <div><span className="orbit-tag">Check your reasoning</span><h2>{question}</h2></div>
      <div>{options.map((option,i)=><button key={option} aria-pressed={answer===i} onClick={()=>respond(i)}><b>{String.fromCharCode(65+i)}</b>{option}</button>)}
      {answer!==null && <p role="status"><strong>{answer===correct?"Correct. ":"Try again. "}</strong>{reason}</p>}</div>
    </section>
    <nav className="orbit-end"><Link to="/learning">My revision schedule</Link><Link to={scene.next}>{scene.link} ↗</Link></nav>
  </>;
}

export default function Studio(){
  const {lesson} = useParams();
  const scene = scenes.find(s=>s.id===lesson);
  useTitle(scene?.title || "Walkthrough",scene?.summary,!!scene);
  useLearningRevision();
  const reviews=getProgress("reviews");
  const done=scenes.filter(s=>reviews?.[keyFor(s)]?.streak>0);
  const {pathname}=useLocation();
  if(!scene) return <Navigate replace to="/java"/>;
  if(pathname!==href(scene)) return <Navigate replace to={href(scene)}/>;
  const group=scenes.filter(item=>item.area===scene.area);
  const label={java:"Java",gate:"GATE CS",dsa:"DSA"}[scene.area];
  return <div className="orbit-studio container">
    <header className="orbit-head"><Link to={"/"+scene.area}>← {label} Arcade</Link><Link to="/learning">{done.filter(item=>group.includes(item)).length} / {group.length} checks passed ↗</Link></header>
    {group.length>1 && <nav className="orbit-tabs" aria-label="Visual lessons">{group.map((item,i)=><Link key={item.id} to={href(item)} aria-current={item===scene?"page":undefined}>
      <span>{done.includes(item)?"✓":number(i+1)}</span>{item.track}
    </Link>)}</nav>}
    {scene?<Player scene={scene} key={scene.id+":"+progressOwner()}/>:<h1>Lesson unavailable. Choose a topic above.</h1>}
  </div>;
}
