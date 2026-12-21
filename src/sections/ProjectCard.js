import { useReadingLine } from "../hooks/usePassage";
import { lazy, Suspense } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import "./ProjectCard.css";
import "./CampusGate.css";

const ProjectDemos = lazy(() => import("./ProjectDemos"));

export function ProjectCard({ project, index }) {
  const readingLine = useReadingLine();
  const reduced = useReducedMotion();
  return <article className="project-story" id={project.id}>
    <div className="campus-track" data-pinned={!reduced && typeof IntersectionObserver !== "undefined" ? "" : undefined}>
      <Suspense fallback={<div className="campus-loading" aria-busy="true" />}>
        <ProjectDemos id={project.id} project={project} index={index} />
      </Suspense>
    </div>
    <div className="project-story__details" ref={readingLine} id={project.id+"-details"}>
      <p className="campus-credit">{project.period} · {project.role} · {project.stack.join(" / ")}</p>
      <dl>
        <div><dt>The problem</dt><dd>{project.problem}</dd></div>
        <div><dt>My contribution</dt><dd>{project.solution}</dd></div>
        <div><dt>What I built</dt><dd>{project.description}</dd></div>
      </dl>
    </div>
  </article>;
}
