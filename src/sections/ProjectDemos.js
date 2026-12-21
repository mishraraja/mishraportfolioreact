import { useCallback, useLayoutEffect, useState } from "react";
import { usePassage } from "../hooks/usePassage";
import { useReducedMotion } from "../hooks/useReducedMotion";
import "./ProjectDemos.css";

const clamp = value => Math.max(0, Math.min(1, value));

// Center the whole card if it fits. On shorter screens the illustration
// stays in view while the text above it can scroll under the header.
function useCampusPin(scene) {
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    if (reduced || !window.ResizeObserver || !window.IntersectionObserver) return;
    const demo = scene.current;
    const track = demo.closest(".campus-track");
    if (!track) return;
    const card = track.firstElementChild;
    function measure() {
      const height = window.innerHeight;
      const available = height - 104;
      const fits = demo.offsetHeight <= available;
      const offset = demo.getBoundingClientRect().top - card.getBoundingClientRect().top;
      const top = card.offsetHeight <= available
        ? 84 + (available - card.offsetHeight) / 2
        : 84 + (available - demo.offsetHeight) / 2 - offset;
      track.style.setProperty("--pin-top", Math.round(top) + "px");
      track.toggleAttribute("data-pinned", fits);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(card);
    observer.observe(demo);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      track.removeAttribute("data-pinned");
    };
  }, [reduced, scene]);
}

function CampusGate() {
  const [valid, setValid] = useState(true);
  const drive = useCallback((scene, progress) => {
    const track = scene.closest(".campus-track[data-pinned]");
    if (track) {
      const card = track.firstElementChild;
      const distance = track.offsetHeight - card.offsetHeight;
      if (distance > 0) progress = clamp(card.offsetTop / distance);
    }
    const approach = 1 - (1 - clamp(progress / .29)) ** 2;
    const lift = valid ? clamp((progress - .31) / .13) : 0;
    const cross = valid ? clamp((progress - .44) / .52) : 0;
    const x = 14 + approach * 86 + cross * cross * (3 - 2 * cross) * 326;
    scene.querySelector(".shuttle").setAttribute("transform", "translate(" + x + " 0)");
    scene.querySelector(".barrier").setAttribute("transform", "rotate(" + (lift * 86) + " 281 154)");
    scene.querySelectorAll(".wheel").forEach(wheel => {
      wheel.style.transform = "rotate(" + ((x - 14) / 12) + "rad)";
    });
    scene.dataset.phase = approach < 1 ? "approach" : !valid ? "denied" : cross < .65 ? "verified" : "entered";
  }, [valid]);
  const scene = usePassage(drive);
  useCampusPin(scene);
  return <div className="project-blueprint gate-demo" ref={scene}>
    <div className="sample-label">Campus gate · example</div>
    <svg viewBox="0 0 600 232" width="100%" aria-hidden="true">
      <g><path d="M-50 157V98L60 76l85 26 110-44 108 41 98-22 189 17v63Z" fill="#accbc8"/>
      <circle cx="102" cy="47" r="25" fill="#ffd48a"/></g>
      <path fill="#d79c75" d="M372 157V72h182v85Z"/><path d="M360 75l103-51 103 51Z" fill="#96543c"/>
      <path d="M376 80h174M376 119h174" stroke="#fff3dc" strokeWidth="5"/>
      {[385,413,441,469,497,525].map(x=><path key={x} d={`M${x} 91h14v19h-14zM${x} 128h14v23h-14z`} fill="#36485b"/>)}
      <path d="M0 156h600v76H0Z" fill="#434e60"/>
      <path d="M0 159h600" stroke="#d6d0bc" strokeWidth="5"/>
      <path d="M0 214h600" stroke="#eae6d9" strokeWidth="3" strokeDasharray="22 14"/>
      {[36,184,344,565].map(x=><g key={x} transform={`translate(${x} 154)`}><path d="M0 0V-44" stroke="#855336" strokeWidth="7"/><ellipse cy="-57" rx="21" ry="38" fill="#267769"/><path d="M0-94v74Q42-61 0-94" fill="#185858"/></g>)}
      <path d="M264 151v-56h64v56Z" fill="#fdf2d9"/><path d="M258 95h76v7h-76Z" fill="#1f4051"/>
      <path d="M274 109h43v22h-43Z" fill="#386375"/>
      <g className="barrier">
        <path d="M191 154h90" stroke="white" strokeWidth="9"/>
        <path d="M191 154h90" stroke="#df533a" strokeWidth="9" strokeDasharray="12 12"/>
      </g>
      <rect x="272" y="143" width="18" height="47" rx="3" fill="#192937"/>
      <circle className="gate-light" cx="281" cy="154" r="5"/>
      <g className="shuttle">
        <ellipse cx="78" cy="195" rx="81" ry="6" fill="#101b30" opacity=".48"/>
        <rect y="128" width="154" height="55" rx="9" fill="#ffc346" stroke="#744c1f" strokeWidth="2"/>
        <path d="M6 164h144M6 174h123" stroke="#c06729" strokeWidth="3"/>
        {[6,25,44,63,82,101,132].map(x=><rect key={x} x={x} y="135" width="16" height="21" rx="3" fill="#203b54"/>)}
        {[7,26,45,64,83,102].map(x=><path key={x} d={`M${x} 136h13l-12 17Z`} fill="#aadaec" opacity=".32"/>)}
        <rect x="118" y="135" width="11" height="42" rx="2" fill="#375169"/>
        <path d="M3 170h6" stroke="#c94232" strokeWidth="5"/>
        <path d="M8 130h138" stroke="#fff1b1" strokeWidth="3"/>
        <path d="M149 171h6" stroke="#fff8d7" strokeWidth="6"/>
        {[29,110].map(x=><g key={x} transform={`translate(${x} 183)`}><g className="wheel"><circle r="12" fill="#142334"/><circle r="7" fill="#e3e8e9"/><path d="M-5 0h10M0-5V5" stroke="#556374" strokeWidth="2"/></g></g>)}
      </g>
    </svg>
    <div className="sample-actions">
      <button type="button" onClick={()=>setValid(v=>!v)}>{valid ? "Try without permit" : "Show permit"}</button>
      <span role="status">{valid ? "Entry allowed" : "No permit · entry denied"}</span>
    </div>
  </div>;
}

const tasks = ["Review employee records", "File meeting notes", "Assign follow-up tasks"];
function Office() {
  const [done, setDone] = useState([true, false, false]);
  const count = done.filter(Boolean).length;
  return <div className="project-blueprint office-demo">
    <div className="sample-label">Office tasks · example</div>
    <svg className="file-tray" viewBox="0 0 360 100" aria-hidden="true">
      <ellipse cx="180" cy="90" rx="94" ry="6" fill="#152c4926"/>
      <path d="M108 88V25h55l10 9h78v54Z" fill="#b66c23"/>
      {[0,1,2].map(i=><g className="file-page" key={i} style={{"--side":i-1}}>
        <rect x="126" y="6" width="106" height="58" rx="4" fill="#fffdf7" stroke="#a6b6ca"/>
        <path d="M137 18h33M137 26h77M137 34h60M137 42h69" stroke="#7692a6" strokeWidth="3"/>
      </g>)}
      <path d="M108 88l-6-43h155l-6 43Z" fill="#efb04e"/>
      <rect x="156" y="56" width="47" height="14" rx="2" fill="#fff3d7"/>
      <path d="M164 63h31" stroke="#a87339" strokeWidth="2"/>
    </svg>
    <strong>Meeting follow-up</strong>
    <progress max={tasks.length} value={count} aria-label="Completed tasks"/>
    {tasks.map((task,i)=><label key={task}><input type="checkbox" checked={done[i]}
      onChange={()=>setDone(values=>values.map((v,j)=>i===j?!v:v))}/><span>{task}</span></label>)}
    <small role="status">{count} of {tasks.length} complete</small>
  </div>;
}

function Appointment() {
  const [slot, setSlot] = useState(null);
  const [booked, setBooked] = useState(false);
  return <div className="project-blueprint appointment-demo" style={slot ? {"--minutes": {"09:00":0,"10:30":90,"11:15":135}[slot]} : undefined}>
    <div className="sample-label">Lab appointments · example</div>
    <svg className="lab-dial" viewBox="0 0 360 98" aria-hidden="true">
      <path d="M28 49H332" stroke="var(--color-border-strong)" strokeDasharray="3 5"/>
      <circle cx="180" cy="49" r="45" fill="var(--color-surface)" stroke="var(--color-accent-strong)" strokeWidth="3"/>
      {Array.from({length:12},(_,i)=><path key={i} d="M180 10v5" stroke="var(--color-fg)" strokeWidth="2" transform={`rotate(${i*30} 180 49)`}/>)}
      <g strokeLinecap="round">
        <path className="hour-hand" d="M180 49v-21" stroke="var(--color-fg)" strokeWidth="5"/>
        <path className="minute-hand" d="M180 49v-32" stroke="var(--color-accent-strong)" strokeWidth="3"/>
      </g>
      <circle cx="180" cy="49" r="4" fill="var(--color-accent-strong)"/>
    </svg>
    <strong>{booked ? "Example booking confirmed" : "Pick a time"}</strong>
    <div className="slot-options" role="group" aria-label="Example appointment slots">
      {["09:00","10:30","11:15"].map(time=><button type="button" key={time} disabled={booked} aria-pressed={time===slot} onClick={()=>setSlot(time)}>{time}</button>)}
    </div>
    <div className="sample-actions">
      <button type="button" disabled={!slot} onClick={()=>setBooked(v=>!v)}>{booked ? "Change time" : "Try booking"}</button>
      <span role="status">{booked ? "Reserved at " + slot : "Demo only"}</span>
    </div>
  </div>;
}

export default function ProjectDemos({ id }) {
  if (id === "campus-vehicle-system") return <CampusGate />;
  if (id === "office-management-system") return <Office />;
  if (id === "pathology-web-app") return <Appointment />;
  return null;
}
