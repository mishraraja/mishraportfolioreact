import { lazy, Suspense, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { usePassage } from "../hooks/usePassage";
import "./ProjectCard.css";
import "./CampusGate.css";

const ProjectDemos = lazy(() => import("./ProjectDemos"));

// Drive decorative layers only. Scrolling never changes a form selection.
function paintProject(el, progress) {
  const p = Math.max(0, Math.min(1, (progress - .12) / .76));
  el.style.setProperty("--travel", p.toFixed(4));
  el.dataset.step = Math.min(2, Math.floor(p * 3));
}

export function ProjectCard({ project, index, order = index }) {
  const media = usePassage(paintProject);
  const reduced = useReducedMotion();
  const [expanded, setExpanded] = useState(false);
  const detailId = useId();
  const href = project.liveUrl || project.repoUrl;
  const campus = project.id === "campus-vehicle-system";
  const Component = href ? motion.a : motion.div;
  const linkProps = href ? { href, target: "_blank", rel: "noreferrer" } : {};

  return (
    <motion.article className="project-story" layout={reduced ? false : "position"}
      exit={{ opacity: 0, scale: reduced ? 1 : .985 }} transition={{ duration: .18 }}>
    {campus ? (
      <div className="campus-track" data-pinned={!reduced && typeof IntersectionObserver !== "undefined" ? "" : undefined}>
        <Suspense fallback={<div className="campus-loading" aria-busy="true" />}>
          <ProjectDemos id={project.id} project={project} index={index} />
        </Suspense>
      </div>
    ) : (
    <Component
      className="project-card"
      initial={reduced ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: reduced ? 0 : 0.45, delay: order * 0.04, ease: [0.16, 1, 0.3, 1] }}
      {...linkProps}
    >
      <span className="project-card__index">{String(index + 1).padStart(2, "0")}</span>

      <div className="project-card__media" ref={media}>
        {project.image ? (
          <div className="portal-preview">
            <div className="portal-window">
              <span>universities.jharkhand.gov.in</span>
              <img src={project.image} alt={project.imageAlt || project.title} loading="lazy" decoding="async" width="1568" height="682" />
            </div>
            <div className="portal-path" aria-hidden="true">
              <span>Universities</span><span>Register</span><span>Apply</span>
            </div>
          </div>
        ) : (
          <Suspense fallback={<span role="status">Loading example...</span>}><ProjectDemos id={project.id} /></Suspense>
        )}
      </div>

      <div className="project-card__body">
        <span className="project-card__kind">{project.liveUrl ? "LIVE PROJECT" : "PROJECT EXAMPLE"} <span aria-hidden="true">/</span> {project.category.includes("desktop") ? "DESKTOP SYSTEM" : "WEB APPLICATION"}</span>
        {project.period ? <span className="project-card__period text-muted">{project.period}</span> : null}
        <h3>{project.title}</h3>
        <p className="text-muted">{project.description}</p>
        <p className="project-owner">{project.role}</p>
        <div className="project-card__stack">
          {project.stack?.map((tech) => (
            <span key={tech} className="tag">
              {tech}
            </span>
          ))}
        </div>
      </div>

      {href ? <span className="project-card__link">View Project →</span> : null}
    </Component>
    )}
    <div className="project-story__details" id={project.id+"-details"}>
      {campus && <p className="campus-credit">{project.period} &middot; {project.role} &middot; {project.stack.join(" / ")}</p>}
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
      </motion.div>}
      </AnimatePresence>
    </div>
    </motion.article>
  );
}
