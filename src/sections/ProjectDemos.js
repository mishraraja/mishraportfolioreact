import { useState } from "react";
import { CampusGate } from "./CampusGate";
import "./ProjectDemos.css";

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

export default function ProjectDemos({ id, project, index }) {
  if (id === "campus-vehicle-system") return <CampusGate project={project} index={index} />;
  if (id === "office-management-system") return <Office />;
  if (id === "pathology-web-app") return <Appointment />;
  return null;
}
