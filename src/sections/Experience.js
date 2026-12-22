
import { experience } from "../data/experience";
import { SectionHeading } from "../components/ui/SectionHeading";
import { useScrollStory } from "../hooks/useScrollStory";
import "./Experience.css";

const layers = [
  { name: "Browser", tools: "Angular · jQuery", detail: "I build the forms and screens people use, then connect them to the Java application." },
  { name: "Service", tools: "Spring Boot · Spring Security", detail: "I implement REST endpoints and use Spring Security to check access." },
  { name: "Storage", tools: "Hibernate / JPA · SQL", detail: "I map Java objects to tables and work with PostgreSQL and MySQL." },
];

function carryRequest(el,p) {
  const at = Math.max(0,Math.min(3,(p-.125)*4));
  const y = at < 1 ? at : at < 2 ? 1-.35*Math.sin((at-1)*Math.PI) : at-1;
  el.style.setProperty("--request-y", (12+94*y)+"px");
}

function Role({role}) {
  const {ref,step} = useScrollStory(4,carryRequest);
  const active = [0,1,1,2][step];
  const example = [
    ["Form submission","POST /applications", "The browser sends a student ID and course."],
    ["Access check","403 Forbidden","The request lacks permission. No row is written."],
    ["Authorised retry","Access granted","With permission restored, the service forwards the validated form to storage."],
    ["Database","1 application saved","The transaction commits and the service returns an application reference."]
  ];
  return <div className="scroll-run"><article className="role scroll-scene" ref={ref} data-step={step}>
    <div className="role__notes">
      <span className="eyebrow">{role.period}</span>
      <h3>{role.role}</h3>
      <p>I work on the application form, the Java services behind it and the SQL queries that save each submission.</p>
      <ol className="story-steps">
        {layers.map((layer,i)=><li key={layer.name} aria-current={active===i?"step":undefined}>{layer.name}</li>)}
      </ol>
      <div className="role__detail" aria-live="polite">
        <div className="story-variants">{layers.map((layer,i)=>
          <div key={layer.name} aria-hidden={active!==i}><strong>{layer.tools}</strong><p>{layer.detail}</p></div>
        )}</div>
      </div>
      <ol className="story-transcript">{example.map(([label,result,copy])=><li key={label}>{result} / {copy}</li>)}</ol>
    </div>
    <div className="role__example" style={{"--signal":active/2,"--spread":active===1?"24px":"12px"}}>
      <div className="role__drawing" aria-hidden="true">
      <svg viewBox="0 0 460 400" width="100%">
        <path d="M62 82V318" stroke="var(--color-border-strong)" strokeDasharray="3 5"/>
        <circle cx="62" cy="82" r="9" fill={step===1?"#e17634":"var(--color-accent-strong)"} style={{transform:"translateY(var(--request-y))"}}/>
        {[2,1,0].map(i=><g key={i} className={i===active?"is-lit":""} style={{transform:"translateY(calc("+(94+i*94)+"px + "+(i-1)+" * var(--spread, 0px)))"}}>
          <path d="M99 0v13l146 62 146-62V0" fill="var(--color-accent-soft)" stroke="var(--color-border-strong)" />
          <path className="role__slab" d="M99 0 245-62 391 0 245 62Z"/>
          <text x="245" y="6" textAnchor="middle" fontSize="18" fontWeight="600">{layers[i].name}</text>
          <path d="M62 0H99" stroke="var(--color-border-strong)"/>
          <circle cx="62" r="4" fill="var(--color-accent)"/>
        </g>)}
      </svg>
      </div>
      <div className="story-variants">{example.map(([label,result,copy],i)=>
        <div className="role__trace story-frame" key={label} aria-hidden={step!==i}>
          <span>Admissions API / {label}</span><code>{result}</code><p>{copy}</p>
        </div>
      )}</div>
    </div>
  </article></div>;
}

export function Experience() {
  return <section id="experience" className="experience section">
    <div className="container">
      <SectionHeading index="02" eyebrow="Experience" title="Backend development for university admissions" />
      {experience.map(role=><div key={role.period}><Role role={role}/><ul className="role-summary">{role.highlights.map(text=><li key={text}>{text}</li>)}</ul></div>)}
    </div>
  </section>;
}
