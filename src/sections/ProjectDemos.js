import { useCallback, useState } from "react";
import { usePassage } from "../hooks/usePassage";
import "./ProjectDemos.css";

const clamp = value => Math.max(0, Math.min(1, value));

function CampusGate() {
  const [valid, setValid] = useState(true);
  const drive = useCallback((scene, progress) => {
    const approach = clamp(progress / .34);
    const lift = valid ? clamp((progress - .34) / .12) : 0;
    const cross = valid ? clamp((progress - .46) / .46) : 0;
    const x = 14 + approach * 86 + cross * 326;
    scene.querySelector(".shuttle").setAttribute("transform", "translate(" + x + " 0)");
    scene.querySelector(".barrier").setAttribute("transform", "rotate(" + (lift * 86) + " 281 154)");
    scene.querySelectorAll(".wheel").forEach(wheel => {
      wheel.style.transform = "rotate(" + ((x - 14) / 12) + "rad)";
    });
    scene.dataset.phase = approach < 1 ? "approach" : !valid ? "denied" : cross < .65 ? "verified" : "entered";
  }, [valid]);
  const scene = usePassage(drive);
  return <div className="project-blueprint gate-demo" ref={scene}>
    <div className="sample-label">Campus gate · example</div>
    <svg viewBox="0 0 600 232" width="100%" aria-hidden="true">
      <path d="M0 157V98L60 76l85 26 110-44 108 41 98-22 139 17v63Z" fill="#accbc8"/>
      <circle cx="102" cy="47" r="25" fill="#ffd48a"/>
      <path fill="#d79c75" d="M372 157V72h182v85Z"/><path d="M360 75l103-51 103 51Z" fill="#96543c"/>
      <path d="M376 80h174M376 119h174" stroke="#fff3dc" strokeWidth="5"/>
      {[385,413,441,469,497,525].map(x=><path key={x} d={`M${x} 91h14v19h-14zM${x} 128h14v23h-14z`} fill="#36485b"/>)}
      <path d="M0 156h600v76H0Z" fill="#434e60"/>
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
        <rect y="128" width="154" height="55" rx="9" fill="#ffc346" stroke="#744c1f" strokeWidth="2"/>
        <path d="M6 164h144M6 174h123" stroke="#c06729" strokeWidth="3"/>
        {[6,25,44,63,82,101,132].map(x=><rect key={x} x={x} y="135" width="16" height="21" rx="3" fill="#203b54"/>)}
        <rect x="118" y="135" width="11" height="42" rx="2" fill="#375169"/>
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
  return <div className="project-blueprint appointment-demo">
    <div className="sample-label">Lab appointments · example</div>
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
