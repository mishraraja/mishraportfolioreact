import { projects } from "../data/projects";
import { SectionHeading } from "../components/ui/SectionHeading";
import { ProjectCard } from "./ProjectCard";
import "./Projects.css";

export function Projects() {
  return <section id="projects" className="projects section">
    <div className="container">
      <SectionHeading index="03" eyebrow="Portfolio" title="My projects"
        description="These examples use sample data and don’t affect live records." />
      <div className="projects__list">
        {projects.map((project,index)=><ProjectCard key={project.id} project={project} index={index} />)}
      </div>
    </div>
  </section>;
}
