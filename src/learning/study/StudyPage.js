import { lazy, Suspense } from "react";
import { useParams } from "react-router-dom";
import { useTitle } from "../../dsa/useTitle";
import { NotFound } from "../../sections/NotFound";
import { progressOwner, useLearningRevision } from "../progressStore";
import { StudyNav } from "./StudyUI";
import tools from "./tools.json";
import "../Learning.css";

const screens = {
  interview: lazy(() => import("./Interview")),
  assessment: lazy(() => import("./Assessment")),
  analytics: lazy(() => import("./Analytics")),
  tutor: lazy(() => import("./Tutor")),
  code: lazy(() => import("./CodeLab")),
};

export default function StudyPage() {
  const { slug } = useParams();
  const tool = tools.find(item => item.slug === slug);
  useLearningRevision();
  useTitle(tool?.title || "Page not found", tool?.description, Boolean(tool));
  const Screen = tool && screens[slug];
  if (!Screen) return <NotFound />;
  return <article className="learning-page container">
    <header><span className="eyebrow">Learning tools</span><h1>{tool.title}</h1><p>{tool.description}</p></header>
    <StudyNav />
    <Suspense fallback={<p role="status">Opening {tool.title}…</p>}>
      <Screen key={slug + ":" + progressOwner()} />
    </Suspense>
  </article>;
}
