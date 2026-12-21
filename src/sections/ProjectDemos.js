import { useCallback, useLayoutEffect, useState } from "react";
import { usePassage } from "../hooks/usePassage";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { CampusGate } from "./CampusGate";
import { Sky } from "./Sky";
import { University, Office, Laboratory } from "./ProjectArt";
import "./ProjectDemos.css";

const scenes = {
  "gov-education-portal": {
    name:"portal", Art:University, steps:[
      ["Choose a university", "Students can browse universities and find admissions information in one place."],
      ["Register online", "The student creates a portal account before starting an application."],
      ["Send the application", "The portal connects the application form to the Java and Spring Boot services I maintain."]
    ]
  },
  "office-management-system": {
    name:"office", Art:Office, steps:[
      ["Prepare a meeting", "Staff can look up employee records and schedule a meeting in the same desktop app."],
      ["File the notes", "The team stores the meeting document alongside its other office records."],
      ["Track the follow-up", "Assign tasks and check them off below as the team finishes the work."]
    ]
  },
  "pathology-web-app": {
    name:"appointment", Art:Laboratory, steps:[
      ["Choose a time", "Patients register and pick an appointment. Try a sample booking below."],
      ["Visit the lab", "The sample moves through the lab. I worked on the patient-facing screens for this project."],
      ["Find a report", "Patients can return to the website to view earlier test results."]
    ]
  }
};

const tasks = ["Review employee records", "File meeting notes", "Assign follow-up tasks"];
const times = ["09:00","10:30","11:15"];

function Workflow({ project, index, config }) {
  const { name, steps, Art } = config;
  const [step, setStep] = useState(0);
  const [done, setDone] = useState([true,false,false]);
  const [slot, setSlot] = useState(null);
  const [booked, setBooked] = useState(false);
  const reduced = useReducedMotion();
  const paint = useCallback(stage => {
    const distance = stage.parentElement.offsetHeight - stage.offsetHeight;
    const p = distance > 0 ? Math.max(0,Math.min(1,stage.offsetTop/distance)) : 1;
    const t = p*p*(3-2*p);
    const svg = stage.querySelector(":scope > svg");
    const width = svg.viewBox.baseVal.width;
    const x = 110 + 380*t;
    const camera = 300 + (x-300)*Math.max(0,Math.min(1,(620-width)/360));
    svg.viewBox.baseVal.x = camera - width/2;
    const object = svg.querySelector(".moving-prop");
    const arc = Math.sin(t*Math.PI);
    if (name==="portal") object.setAttribute("transform","translate("+x+" "+(183-116*arc)+") rotate("+(-22*Math.sin(t*Math.PI*2))+")");
    if (name==="office") object.setAttribute("transform","translate("+x+" "+(155-72*arc)+") rotate("+(-12*arc)+")");
    if (name==="appointment") object.setAttribute("transform","translate("+x+" 169)");
    stage.style.setProperty("--progress",p);
    setStep(Math.min(2,Math.floor(p*3)));
  },[name]);
  const scene = usePassage(paint);
  useLayoutEffect(()=>{
    const stage = scene.current;
    const svg = stage.querySelector(":scope > svg");
    function resize() {
      svg.viewBox.baseVal.width = Math.max(300,250*svg.clientWidth/Math.max(1,svg.clientHeight));
      paint(stage);
    }
    resize();
    const observer = window.ResizeObserver && new ResizeObserver(resize);
    observer?.observe(svg);
    return ()=>observer?.disconnect();
  },[paint,scene,reduced]);

  return <div ref={scene} className={"project-stage "+name+"-demo"} data-step={step}>
    <div className="campus-sky">
      <div>
        <span className="campus-label">0{index+1} / {project.liveUrl ? "Live portal" : "Interactive example"}</span>
        <h3>{project.title}</h3>
      </div>
      <div className="campus-chapter">
        <strong><span>0{step+1} / 03</span> {steps[step][0]}</strong>
        <p>{steps[step][1]}</p>
      </div>
    </div>
    <a className="scene-skip" href={"#"+project.id+"-details"}>Details &darr;</a>
    <Sky />
    <svg viewBox="0 0 600 250" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <Art done={done} slot={slot} booked={booked}/>
    </svg>
    <div className="campus-controls">
      <div className="campus-meter" aria-hidden="true"/>
      {name==="portal" && <a className="visit-portal" href={project.liveUrl} target="_blank" rel="noreferrer">Visit live portal ↗</a>}
      {name==="office" && <>
        {tasks.map((task,i)=><label key={task}><input type="checkbox" checked={done[i]}
          onChange={()=>setDone(values=>values.map((value,j)=>i===j?!value:value))}/>{task}</label>)}
        <span role="status">{done.filter(Boolean).length} of 3 complete</span>
      </>}
      {name==="appointment" && <>
        <div role="group" aria-label="Example appointment slots" className="slot-options">
          {times.map(time=><button type="button" key={time} disabled={booked} aria-pressed={slot===time} onClick={()=>setSlot(time)}>{time}</button>)}
        </div>
        <button type="button" disabled={!slot} onClick={()=>setBooked(v=>!v)}>{booked?"Change time":"Try booking"}</button>
        <span role="status">{booked?"Reserved at "+slot:"Demo only"}</span>
      </>}
      <a href={"#"+project.id+"-details"}>Project details ↓</a>
    </div>
  </div>;
}

export default function ProjectDemos({ id, project, index }) {
  if (id === "campus-vehicle-system") return <CampusGate project={project} index={index}/>;
  return <Workflow config={scenes[id]} project={project} index={index}/>;
}
