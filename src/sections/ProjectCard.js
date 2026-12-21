import { lazy, Suspense, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "../hooks/useReducedMotion";
import "./ProjectCard.css";
import "./CampusGate.css";

const ProjectDemos = lazy(() => import("./ProjectDemos"));

export function ProjectCard({ project, index }) {
  const reduced = useReducedMotion();
  const [expanded, setExpanded] = useState(false);
  const detailId = useId();
  return (
    <motion.article className="project-story" layout={reduced ? false : "position"}
      exit={{ opacity: 0, scale: reduced ? 1 : .985 }} transition={{ duration: .18 }}>
      <div className="campus-track" data-pinned={!reduced && typeof IntersectionObserver !== "undefined" ? "" : undefined}>
        <Suspense fallback={<div className="campus-loading" aria-busy="true" />}>
          <ProjectDemos id={project.id} project={project} index={index} />
        </Suspense>
      </div>
    <div className="project-story__details" id={project.id+"-details"}>
      <p className="campus-credit">{project.period} &middot; {project.role} &middot; {project.stack.join(" / ")}</p>
      <button type="button" id={detailId + "-button"} aria-expanded={expanded} aria-controls={detailId}
        onClick={() => setExpanded((value) => !value)}>
        <span>Project details <span className="sr-only">— {project.title}</span></span>
        <motion.span aria-hidden="true" animate={{ rotate: expanded ? 45 : 0 }} transition={{ duration: .2 }}>+</motion.span>
      </button>
      <AnimatePresence initial={false}>
      {expanded && <motion.div id={detailId} role="region" aria-labelledby={detailId + "-button"}
        initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
        transition={{ duration: reduced ? 0 : .28, ease: [.16, 1, .3, 1] }} style={{ overflow: "hidden" }}>
      <dl>
        <div><dt>01 / The problem</dt><dd>{project.problem}</dd></div>
        <div><dt>02 / My contribution</dt><dd><strong>{project.role}.</strong> {project.solution}</dd></div>
        <div><dt>03 / What got built</dt><dd>{project.description}</dd></div>
      </dl>
      {project.image && <a href={project.liveUrl} target="_blank" rel="noreferrer"><img className="portal-shot" src={project.image} alt={project.imageAlt} loading="lazy" width="1568" height="682" /></a>}
      </motion.div>}
      </AnimatePresence>
    </div>
    </motion.article>
  );
}
