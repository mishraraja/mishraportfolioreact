import { useLayoutEffect, useState } from "react";
import { useScrollStory } from "../hooks/useScrollStory";
import { CampusGate } from "./CampusGate";
import { Sky } from "./Sky";
import { University, Office, Laboratory } from "./ProjectArt";
import "./ProjectDemos.css";
import "./Workflow.css";

const scenes = {
  "gov-education-portal": {
    name:"portal", Art:University, Demo:Admissions,
    steps:[
      ["Select", "Find a course", "A student searches the university directory. Choose a course to start a sample application."],
      ["Validate", "Catch an incomplete form", "Try submitting without the student ID. Then include it and compare the response."],
      ["Submit", "What gets saved?", "A valid submission gets a reference number. A rejected form stays editable. I maintain the portal’s Java and Spring Boot services."]
    ]
  },
  "office-management-system": {
    name:"office", Art:Office, Demo:Meeting,
    steps:[
      ["Schedule", "Who owns the follow-up?", "In my desktop app, employee records, schedules and tasks share a MySQL database. Pick an employee for this meeting."],
      ["Assign", "Turn notes into tasks", "A document alone doesn’t tell the team what is left to do. Check off a task and watch the count change."],
      ["Review", "Find unfinished work", "The review shows only open tasks for the selected employee. Finish the list to close the meeting."]
    ]
  },
  "pathology-web-app": {
    name:"appointment", Art:Laboratory, Demo:Lab,
    steps:[
      ["Book", "Pick an available time", "I led the front end for a team of three. The booking screen needs to distinguish a selected time from a confirmed visit."],
      ["Confirm", "Check the appointment", "A selection is a draft until it is confirmed. Change the time to see the same booking update."],
      ["History", "Keep previous results separate", "A new appointment has no result yet. The patient can still open a report from an earlier visit."]
    ]
  }
};

function Admissions({step,select}) {
  const [course,setCourse] = useState("B.Sc. Physics");
  const [registered,setRegistered] = useState(false);
  const [sent,setSent] = useState(false);
  const [attempt,setAttempt] = useState(false);
  const status = sent ? "Saved · APP-024" : registered ? "Ready to submit" : "Registration required";
  return <>
    <div className="desk-bar">Admissions <span>{sent ? "1 application" : "Draft"}</span></div>
    <label className="desk-row">Course
      <select value={course} disabled={sent} onChange={e=>setCourse(e.target.value)}>
        <option>B.Sc. Physics</option><option>B.A. History</option><option>B.Com.</option>
      </select>
    </label>
    {step===0 && !sent ? <>
      <div className="desk-row">Student profile <strong>S-104</strong></div>
      <button onClick={()=>select(1)}>Check this draft</button>
    </> : <>
    <label className="desk-check"><input type="checkbox" checked={registered} disabled={sent} onChange={e=>setRegistered(e.target.checked)}/>Include student ID S-104</label>
    <div className="desk-result" role="status">{attempt && !registered ? "Missing student ID · nothing saved" : status}</div>
    <button onClick={()=>{
      if(sent){setSent(false);setRegistered(false);setAttempt(false);}
      else {setAttempt(true);setSent(registered);if(registered) select(2);}
    }}>{sent?"Reset example":"Submit application"}</button>
    </>}
    <code>{sent ? "APP-024  /  S-104  /  "+course : step===0 ? "Selected course · "+course : registered?"Validation passed":step===2?"Rejected / 0 rows saved":"Missing field / studentId"}</code>
  </>;
}

const tasks = ["Review employee records","File meeting notes","Assign follow-up tasks"];
function Meeting({step,select,done,setDone}) {
  const [owner,setOwner] = useState("Asha");
  const left = tasks.filter((task,i)=>!done[i]);
  return <>
    <div className="desk-bar">Team meeting <span>Mon · 10:00</span></div>
    <label className="desk-row">Task owner
      <select value={owner} onChange={e=>setOwner(e.target.value)}><option>Asha</option><option>Ravi</option></select>
    </label>
    {step===0 ? <>
      <div className="desk-row">Agenda <strong>Weekly review</strong></div>
      <button onClick={()=>select(1)}>Open tasks for {owner}</button>
    </> : <div className="task-lines">{tasks.map((task,i)=>step===2 && done[i]?null:
      <label className="desk-check" key={task}><input type="checkbox" checked={done[i]} onChange={()=>setDone(values=>values.map((v,j)=>i===j?!v:v))}/>{task}</label>)}
      {step===2 && !left.length && <button onClick={()=>setDone([true,false,false])}>Reopen meeting</button>}
    </div>}
    <code role="status">{3-left.length} of 3 complete · {left.length?owner+" has "+left.length+" open":"Meeting closed"}</code>
  </>;
}

function Lab({step,select,slot,setSlot,booked,setBooked}) {
  const [report,setReport] = useState(false);
  return <>
    <div className="desk-bar">Patient P-018 <span>Demo only</span></div>
    {step===2 ? <>
      <div className="desk-row">Earlier visit <strong>12 June</strong></div>
      <button aria-expanded={report} onClick={()=>setReport(v=>!v)}>{report?"Close report":"View previous report"}</button>
      {report && <p>R-012 · Blood count<br/>12 June · Report released</p>}
    </> : <>
      <div className="desk-row">{step===0?"Next visit":booked?"Visit A-021":"Pending confirmation"} <strong>20 June</strong></div>
      <div className="slot-options" role="group" aria-label="Example appointment slots">
        {["09:00","10:30","11:15"].map(time=><button key={time} disabled={booked} aria-pressed={slot===time} onClick={()=>setSlot(time)}>{time}</button>)}
      </div>
      <button disabled={!slot} onClick={()=>{setBooked(!booked);select(booked?0:1);}}>{booked?"Change time":"Try booking"}</button>
    </>}
    <code role="status">{booked?"Reserved at "+slot+" · Result pending":slot?"Selected "+slot+" · Not booked":"No upcoming booking"}</code>
  </>;
}

function Workflow({project,index,config}) {
  const {name,steps,Art,Demo}=config;
  const {ref,step,select}=useScrollStory();
  useLayoutEffect(()=>{
    const svg = ref.current.querySelector(":scope > svg");
    const resize = () => {
      const width = Math.max(420,250*svg.clientWidth/Math.max(1,svg.clientHeight));
      svg.setAttribute("viewBox", (300-width/2)+" 0 "+width+" 250");
    };
    resize();
    const observer = window.ResizeObserver && new ResizeObserver(resize);
    observer?.observe(svg);
    return ()=>observer?.disconnect();
  },[ref]);
  const [done,setDone]=useState([true,false,false]);
  const [slot,setSlot]=useState(null);
  const [booked,setBooked]=useState(false);
  return <div ref={ref} className={"project-stage workflow "+name+"-demo"} data-step={step}>
    <div className="case-layout">
      <div className="case-story">
        <span className="campus-label">0{index+1} / {project.stack.slice(0,2).join(" · ")}</span>
        <h3>{project.title}</h3>
        <nav aria-label={project.title+" steps"}>{steps.map(([label],i)=>
          <button key={label} aria-pressed={step===i} onClick={()=>select(i)}>0{i+1} <span>{label}</span></button>)}</nav>
        <h4>{steps[step][1]}</h4>
        <p>{steps[step][2]}</p>
      </div>
      <div className="case-desk" aria-label={project.title+" example"} role="group">
        <Demo {...{step,select,done,setDone,slot,setSlot,booked,setBooked}} />
      </div>
    </div>
    <Sky/>
    <svg viewBox="-160 0 920 250" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <Art done={done} slot={slot} booked={booked}/>
    </svg>
    <div className="campus-controls">
      <div className="campus-meter" aria-hidden="true"/>
      <span className="trace-note">{{
        portal:["Course selected","Check required fields","Write only if valid"],
        office:["Employee directory","Task assignment","Filter open tasks"],
        appointment:["Available times","Booking status","Previous visits"]
      }[name][step]}</span>
      {project.liveUrl?<a className="visit-portal" href={project.liveUrl} target="_blank" rel="noreferrer">Live portal ↗</a>:null}
      <a href={"#"+project.id+"-details"}>Project details ↓</a>
    </div>
  </div>;
}

export default function ProjectDemos({ id, project, index }) {
  if (id==="campus-vehicle-system") return <CampusGate project={project} index={index}/>;
  return <Workflow config={scenes[id]} project={project} index={index}/>;
}
