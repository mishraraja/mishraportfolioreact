import { skillGroups } from "../data/skills";
import { SectionHeading } from "../components/ui/SectionHeading";
export function Skills() {
  return <section id="skills" className="section"><div className="container">
    <SectionHeading index="05" eyebrow="Technology" title="The tools I work with." description="Organized by responsibility, so you can see where each technology fits." />
    <div className="reading-skills">{skillGroups.map((group) => <section key={group.id}><h3>{group.label}</h3><ul>{group.skills.map(({ name, icon: Icon }) => <li key={name}><Icon aria-hidden="true" /><span>{name}</span></li>)}</ul></section>)}</div>
  </div></section>;
}
