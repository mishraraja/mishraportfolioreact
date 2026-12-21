import { useScrollStory } from "../hooks/useScrollStory";
import { SectionHeading } from "../components/ui/SectionHeading";
import { skillGroups } from "../data/skills";

const paths = [
  ["Build a screen", "An Angular form collects the course and student ID, then sends both to an API.", ["Angular","JavaScript","HTML / CSS","REST APIs"]],
  ["Handle the request","Spring Security checks access. The Java service validates the request before saving a record.", ["Java","Spring Boot","Spring Security","REST APIs","Hibernate / JPA","PostgreSQL"]],
  ["Process events","A service can publish a Kafka event after saving. A separate consumer can then send a notification.", ["Java","Spring Boot","Apache Kafka","Microservices"]]
];

export function Skills() {
  const {ref,step}=useScrollStory();
  return <section id="skills" className="section"><div className="container scroll-run stack-run">
    <div className="scroll-scene stack-story" ref={ref} data-step={step}>
      <SectionHeading pinned index="05" eyebrow="Technology" title="How the tools work together." />
      <ol className="story-steps">{paths.map(([label],i)=><li key={label} aria-current={i===step?"step":undefined}>{label}</li>)}</ol>
      <div className="story-variants">{paths.map(([label,text],i)=>
        <p key={label} aria-hidden={i!==step} className="tool-example story-frame">{text}</p>)}</div>
      <div className="reading-skills">{skillGroups.map(group=><section key={group.id}>
        <h3>{group.label}</h3>
        <ul>{group.skills.map(({name,icon:Icon})=><li data-lit={paths[step][2].includes(name)} key={name}><Icon aria-hidden="true"/>{name}</li>)}</ul>
      </section>)}</div>
      <ol className="story-transcript">{paths.map(([name,text])=><li key={name}>{text}</li>)}</ol>
    </div>
  </div></section>;
}
