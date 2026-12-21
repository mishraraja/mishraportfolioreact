import { useState } from "react";
import { experience } from "../data/experience";
import { SectionHeading } from "../components/ui/SectionHeading";
import { usePassage } from "../hooks/usePassage";
import "./Experience.css";

const layers = [
  { name: "Browser", tools: "Angular · jQuery", detail: "I build the forms and screens people use, then connect them to the Java application." },
  { name: "Service", tools: "Spring Boot · Spring Security", detail: "I implement REST endpoints and control which operations a signed-in user can perform." },
  { name: "Storage", tools: "Hibernate / JPA · SQL", detail: "I map Java objects to tables and work with PostgreSQL and MySQL." },
];

function drawStack(el, progress) {
  el.style.setProperty("--spread", Math.round(25 * (1 - Math.abs(2 * progress - 1))) + "px");
  el.style.setProperty("--signal", progress);
}

function Role({role}) {
  const [active, setActive] = useState(1);
  const drawing = usePassage(drawStack, .5);
  return <article className="role">
    <div className="role__notes">
      <span className="eyebrow">{role.period}</span>
      <h3>{role.role}</h3>
      <p>{role.summary}</p>
      <div role="group" aria-label="Explore my responsibilities" className="role__tabs">
        {layers.map((layer,i)=><button key={layer.name} type="button" aria-pressed={i===active}
          onClick={()=>setActive(i)}>{layer.name}</button>)}
      </div>
      <div className="role__detail" aria-live="polite">
        <strong>{layers[active].tools}</strong>
        <p>{layers[active].detail}</p>
      </div>
      <div className="role__tasks"><h4>Full responsibilities</h4>
        <ul>{role.highlights.map(text=><li key={text}>{text}</li>)}</ul>
      </div>
    </div>
    <div className="role__drawing" ref={drawing} aria-hidden="true">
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
  </article>;
}

export function Experience() {
  return <section id="experience" className="experience section">
    <div className="container">
      <SectionHeading index="02" eyebrow="Experience" title="From the browser to the database." />
      {experience.map(role=><Role key={role.period} role={role}/>)}
    </div>
  </section>;
}
