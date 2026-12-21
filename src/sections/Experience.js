import { useCallback, useState } from "react";
import { experience } from "../data/experience";
import { SectionHeading } from "../components/ui/SectionHeading";
import { usePassage } from "../hooks/usePassage";
import "./Experience.css";

const layers = [
  { name: "Browser", tools: "Angular · jQuery", detail: "I build the forms and screens people use, then connect them to the Java application." },
  { name: "Service", tools: "Spring Boot · Spring Security", detail: "I implement REST endpoints and use Spring Security to check access." },
  { name: "Storage", tools: "Hibernate / JPA · SQL", detail: "I map Java objects to tables and work with PostgreSQL and MySQL." },
];

function drawStack(el, progress) {
  el.style.setProperty("--spread", Math.round(25 * (1 - Math.abs(2 * progress - 1))) + "px");
  el.style.setProperty("--signal", progress);
}

function Role({role}) {
  const [manual, setManual] = useState(null);
  const [current, setCurrent] = useState(0);
  const [allowed, setAllowed] = useState(true);
  const active = manual ?? current;
  const paint = useCallback((el,p)=>{
    drawStack(el,p);
    setCurrent(Math.min(2,Math.floor(p*3)));
  },[]);
  const drawing = usePassage(paint, .5);
  const example = [
    ["Form submission","POST /applications", "The form sends a student ID and course."],
    ["Access check",allowed?"Access granted":"403 Forbidden",allowed?"The service can pass the application to storage.":"Stop here. This request cannot save a record."],
    ["Database",allowed?"1 application saved":"0 records written",allowed?"The service returns an application reference.":"The request was rejected before it reached the database."]
  ];
  return <article className="role">
    <div className="role__notes">
      <span className="eyebrow">{role.period}</span>
      <h3>{role.role}</h3>
      <p>{role.summary}</p>
      <div role="group" aria-label="Explore my responsibilities" className="role__tabs">
        {layers.map((layer,i)=><button key={layer.name} type="button" aria-pressed={i===active}
          onClick={()=>setManual(i)}>{layer.name}</button>)}
      </div>
      <div className="role__detail" aria-live="polite">
        <strong>{layers[active].tools}</strong>
        <p>{layers[active].detail}</p>
      </div>
      {manual!==null && <button className="resume-trace" onClick={()=>setManual(null)}>Follow scroll again</button>}
      <div className="role__tasks"><h4>Full responsibilities</h4>
        <ul>{role.highlights.map(text=><li key={text}>{text}</li>)}</ul>
      </div>
    </div>
    <div className="role__example" ref={drawing}>
      <div className="role__drawing" aria-hidden="true">
      <svg viewBox="0 0 460 400" width="100%">
        <path d="M62 82V318" stroke="var(--color-border-strong)" strokeDasharray="3 5"/>
        <circle cx="62" cy="82" r="6" fill="var(--color-accent-strong)" style={{transform:"translateY(calc(var(--signal, .5) * 236px))"}}/>
        {[2,1,0].map(i=><g key={i} className={i===active?"is-lit":""} style={{transform:"translateY(calc("+(94+i*94)+"px + "+(i-1)+" * var(--spread, 0px)))"}}>
          <path d="M99 0v13l146 62 146-62V0" fill="var(--color-accent-soft)" stroke="var(--color-border-strong)" />
          <path className="role__slab" d="M99 0 245-62 391 0 245 62Z"/>
          <text x="245" y="6" textAnchor="middle" fontSize="18" fontWeight="600">{layers[i].name}</text>
          <path d="M62 0H99" stroke="var(--color-border-strong)"/>
          <circle cx="62" r="4" fill="var(--color-accent)"/>
        </g>)}
      </svg>
      </div>
      <div className="role__trace">
        <span>Example / {example[active][0]}</span>
        <code>{example[active][1]}</code>
        <p>{example[active][2]}</p>
        <button aria-pressed={!allowed} onClick={()=>{setAllowed(v=>!v);setManual(1);}}>{allowed?"Try without permission":"Grant permission"}</button>
      </div>
    </div>
  </article>;
}

export function Experience() {
  return <section id="experience" className="experience section">
    <div className="container">
      <SectionHeading index="02" eyebrow="Experience" title="What happens when a student clicks Apply?" />
      {experience.map(role=><Role key={role.period} role={role}/>)}
    </div>
  </section>;
}
