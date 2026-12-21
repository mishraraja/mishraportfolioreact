import { useLayoutEffect } from "react";
import { useScrollStory } from "../hooks/useScrollStory";
import { CampusGate } from "./CampusGate";
import { Sky } from "./Sky";
import { University, Office, Laboratory } from "./ProjectArt";
import "./ProjectDemos.css";
import "./Workflow.css";

const scenes = {
  "gov-education-portal": {
    name:"portal", Art:University, header:"Admissions", steps:[
      ["Draft", "A student starts an application", "The student chooses B.Sc. Physics. The draft has a course, but the university still needs a student ID.", "Draft", "Course","B.Sc. Physics","Student ID","Missing","No application saved"],
      ["Validate","The form is incomplete", "The service rejects the draft and identifies the missing field. The student can correct it without retyping the course.", "Validation failed","Required field","Student ID","Course retained","B.Sc. Physics","Missing studentId · 0 rows saved"],
      ["Save","One application, one reference", "The student adds the ID. The service validates the corrected form and returns a reference for the saved application.", "Submitted","Student ID","S-104","Course","B.Sc. Physics","APP-024 · 1 application saved"]
    ]
  },
  "office-management-system": {
    name:"office", Art:Office, header:"Weekly review", steps:[
      ["Schedule","A meeting needs an owner","The office manager schedules Monday’s review and links it to Asha’s employee record.", "Scheduled","Meeting","Monday · 10:00","Owner","Asha","3 tasks pending"],
      ["Assign","Two tasks are complete","Asha reviews the employee records and files the notes. The system keeps the remaining action open.", "In progress","Review records","Complete","File meeting notes","Complete","1 open · Assign follow-up tasks"],
      ["Review","The last task closes the meeting","Asha assigns the follow-up work. The review now has no unfinished items and the notes remain available.", "Closed","Assigned by","Asha","Meeting notes","Filed","3 of 3 complete · 0 open"]
    ]
  },
  "pathology-web-app": {
    name:"appointment", Art:Laboratory, header:"Patient P-018", steps:[
      ["Request","A patient requests a time","The booking screen shows the preferred time. A request alone doesn’t reserve an appointment.", "Draft","Visit date","20 June","Requested time","10:30","Waiting for confirmation"],
      ["Confirm","The appointment is reserved","The reservation has a reference. The patient can now tell it apart from an unconfirmed request.", "Confirmed","Appointment","A-021","Reserved for","20 June · 10:30","Upcoming visit · Result pending"],
      ["History","An earlier report is available","The new visit has no result yet. The patient can still read a report from 12 June without confusing the two visits.", "History","12 June · R-012","Report ready","20 June · A-021","Pending","Previous report · Blood count"]
    ]
  }
};

// The camera lingers at each object, then travels while the next step comes into view.
function frameProject(stage,p,held) {
  const svg = stage.querySelector(":scope > svg");
  const ratio = Number(svg.dataset.ratio);
  if (!ratio) return;
  const portal = stage.classList.contains("portal-demo");
  const focus = stage.classList.contains("appointment-demo") ? [108,300,496]
    : stage.classList.contains("office-demo") ? [195,352,300] : [248,300,300];
  const leg = p < .5 ? 0 : 1;
  const t = Math.min(1,Math.max(0,(p - leg/3 - .19)/.286));
  const mix = t*t*(3-2*t);
  const centre = focus[leg] + mix*(focus[leg+1]-focus[leg]);
  const enter = Math.min(1,p/.18,(1-p)/.13);
  const zoom = held ? 1 + enter*(.18 + .06*leg - .13*Math.sin(Math.PI*mix)) : 1;
  // Keep the roofline low enough for a clear flight path, even on a narrow phone.
  const width = Math.max(held ? 315 : 605, (portal ? 282 : 250)*ratio) / zoom;
  const x = 300 + (centre-300)*enter;
  const height = width/ratio;
  const y = 250 - height - (zoom-1)*110;
  svg.setAttribute("viewBox",[x-width/2,y,width,height].join(" "));
}

function Workflow({project,index,config}) {
  const {name,steps,Art,header}=config;
  const {ref,step}=useScrollStory(steps.length,frameProject);
  useLayoutEffect(()=>{
    const svg = ref.current.querySelector(":scope > svg");
    const resize = () => {
      svg.dataset.ratio = Math.max(1,svg.clientWidth)/Math.max(1,svg.clientHeight);
      frameProject(ref.current, Number(ref.current.style.getPropertyValue("--progress")), !ref.current.hasAttribute("data-static"));
    };
    resize();
    const observer = window.ResizeObserver && new ResizeObserver(resize);
    observer?.observe(svg);
    return ()=>observer?.disconnect();
  },[ref]);
  return <div ref={ref} className={"project-stage workflow "+name+"-demo"} data-step={step}>
    <div className="case-layout">
      <div className="case-story">
        <span className="campus-label">0{index+1} / {project.stack.slice(0,2).join(" · ")}</span>
        <h3>{project.title}</h3>
        <ol className="story-steps">{steps.map(([label],i)=>
          <li key={label} aria-current={i===step?"step":undefined}>0{i+1} {label}</li>)}</ol>
        <ol className="story-transcript">{steps.slice(0,-1).map(([label,heading,text])=><li key={label}><strong>{heading}</strong> {text}</li>)}</ol>
        <div className="story-variants">{steps.map(([label,title,copy],i)=>
          <div key={label} aria-hidden={i!==step} className="story-frame"><h4>{title}</h4><p>{copy}</p></div>)}</div>
      </div>
      <div className="case-desk">
        <div className="desk-bar">{header}<span>{steps[step][3]}</span></div>
        <div className="story-variants">{steps.map(([label,,,,field,value,second,detail,result],i)=>
        <div className="story-frame" key={label} aria-hidden={i!==step}>
          <div className="desk-row">{field}<strong>{value}</strong></div>
          <div className="desk-row">{second}<strong>{detail}</strong></div>
          <code>{result}</code>
        </div>)}</div>
      </div>
    </div>
    <Sky/>
    <svg viewBox="-160 0 920 250" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <Art done={[step>0,step>0,step===2]} slot="10:30" step={step}/>
    </svg>
    <div className="campus-controls">
      <div className="campus-meter" aria-hidden="true"/>
      <span>0{step+1} / 03 · {steps[step][0]}</span>
      {project.liveUrl && <a className="visit-portal" href={project.liveUrl} target="_blank" rel="noreferrer">Live portal ↗</a>}
      <a href={"#"+project.id+"-details"}>Details ↓</a>
    </div>
  </div>;
}

export default function ProjectDemos({ id, project, index }) {
  return id==="campus-vehicle-system" ? <CampusGate project={project} index={index}/> :
    <Workflow config={scenes[id]} project={project} index={index}/>;
}
