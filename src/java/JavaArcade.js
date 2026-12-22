import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { JavaFrame } from "./JavaFrame";
import { JavaHub } from "./pages/JavaHub";
import { WorldPage } from "./pages/WorldPage";
import { LabPage, LabsIndex } from "./pages/LabPage";
import { ThisOrThat } from "./pages/ThisOrThat";
import { GuessOutput } from "./pages/GuessOutput";
import { Revise } from "./pages/Revise";
import JavaProjectGuide from "../java-guide/JavaProjectGuide";
import { NotFound } from "../sections/NotFound";
const Playground = lazy(() => import("./design/Playground"));
const AwsCourse = lazy(() => import("./aws/AwsCourse"));
const InterviewBank = lazy(() => import("./pages/InterviewBank"));

export default function JavaArcade() {
  return <JavaFrame>
    <Routes>
      <Route index element={<JavaHub />} />
      <Route path="labs" element={<LabsIndex />} />
      <Route path="lab/:labId" element={<LabPage />} />
      <Route path="play/this-or-that" element={<ThisOrThat />} />
      <Route path="play/guess-output" element={<GuessOutput />} />
      <Route path="revise" element={<Revise />} />
      <Route path="guide" element={<JavaProjectGuide />} />
      <Route path="system-design" element={<Suspense fallback={<p role="status">Loading design playground...</p>}><Playground /></Suspense>} />
      <Route path="aws/:topic?" element={<Suspense fallback={<p role="status">Loading AWS simulator…</p>}><AwsCourse /></Suspense>} />

      <Route path="interview" element={<Suspense fallback={<p role="status">Opening interview questions…</p>}><InterviewBank /></Suspense>} />
      <Route path=":worldId" element={<WorldPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </JavaFrame>;
}
