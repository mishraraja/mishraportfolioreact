import { useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { projects, projectCategories } from "../data/projects";
import { SectionHeading } from "../components/ui/SectionHeading";
import { ProjectCard } from "./ProjectCard";
import { SegmentedControl } from "../components/ui/SegmentedControl";
import "./Projects.css";

export function Projects() {
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(() => {
    if (filter === "all") return projects;
    return projects.filter((p) => p.category?.includes(filter));
  }, [filter]);

  return (
    <section id="projects" className="projects section">
      <div className="container">
        <SectionHeading
          index="03"
          eyebrow="Portfolio"
          title="Four decisions behind a screen."
          description="Scroll through each workflow or choose a step. These examples use sample records in your browser. Only the portal link opens a live service."
        />

        <div className="projects__toolbar">
          <SegmentedControl label="Filter projects" value={filter} onChange={setFilter}
            options={[{ id: "all", label: "All work", count: projects.length }, ...projectCategories.map((cat) => ({
              ...cat, count: projects.filter((project) => project.category?.includes(cat.id)).length,
            }))]} />
          <p className="projects__count" role="status">{filtered.length} of {projects.length} projects</p>
          <a className="project-source" href="#github">Public repositories &#8595;</a>
        </div>

        {filtered.length > 0 ? (
          <LayoutGroup id="selected-work"><motion.div layout className="projects__list">
            <AnimatePresence initial={false}>
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} index={projects.indexOf(project)} />
            ))}
            </AnimatePresence>
          </motion.div></LayoutGroup>
        ) : null}
      </div>
    </section>
  );
}
