import { useState } from "react";
import { skillGroups } from "../data/skills";
import { SectionHeading } from "../components/ui/SectionHeading";

const paths = [
  { label:"All tools" },
  { label:"Build an API", tools:["Java","Spring Boot","Spring Security","REST APIs","Hibernate / JPA","PostgreSQL"], example:"A Spring Boot endpoint checks access, reads a record with JPA and returns JSON." },
  { label:"Build a screen", tools:["Angular","JavaScript","HTML / CSS","REST APIs"], example:"An Angular form collects input, sends it to a REST endpoint and shows the result." },
  { label:"Process events", tools:["Java","Spring Boot","Apache Kafka","Microservices"], example:"A Java service publishes an event to Kafka so another service can process it independently." },
];

export function Skills() {
  const [path, setPath] = useState(paths[0]);
  return <section id="skills" className="section"><div className="container">
    <SectionHeading index="05" eyebrow="Technology" title="Which tools fit the task?" />
    <div className="tool-switch" role="group" aria-label="Filter tools by task">
      {paths.map(item=><button type="button" key={item.label} aria-pressed={path===item} onClick={()=>setPath(item)}>{item.label}</button>)}
    </div>
    <p className="tool-example" role="status">{path.example || "Choose a task above to see how the pieces work together."}</p>
    <div className="reading-skills">{skillGroups.map(group=>{
      const skills = group.skills.filter(skill=>!path.tools || path.tools.includes(skill.name));
      return skills.length ? <section key={group.id}>
        <h3>{group.label}</h3>
        <ul>{skills.map(({name,icon:Icon})=><li key={name}><Icon aria-hidden="true"/><span>{name}</span></li>)}</ul>
      </section> : null;
    })}</div>
  </div></section>;
}
