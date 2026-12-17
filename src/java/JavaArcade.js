import { Link, NavLink, Route, Routes } from "react-router-dom";
import { JavaProgressProvider, useJavaProgress } from "./progress";
import { JavaHub } from "./pages/JavaHub";
import { WorldPage } from "./pages/WorldPage";
import { LabPage, LabsIndex } from "./pages/LabPage";
import { ThisOrThat } from "./pages/ThisOrThat";
import { GuessOutput } from "./pages/GuessOutput";
import { Revise } from "./pages/Revise";
import JavaProjectGuide from "../java-guide/JavaProjectGuide";
import { NotFound } from "../sections/NotFound";
import Simulator from "./simulator/Simulator";
import "../dsa/sharedStyles";
import "./JavaArcade.css";
const Playground = lazy(() => import("./design/Playground"));
const AwsCourse = lazy(() => import("./aws/AwsCourse"));
const InterviewBank = lazy(() => import("./pages/InterviewBank"));

const LINKS = [
  { to: "/java", label: "Start here", icon: "01", end: true },
  { to: "/java/simulator", label: "Simulator", icon: "02" },
  { to: "/java/aws", label: "AWS", icon: "☁" },
  { to: "/java/interview", label: "Interview questions", icon: "03" },
  { to: "/java/labs", label: "Labs", icon: "🧪" },
  { to: "/java/revise", label: "Revision", icon: "↗" },
  { to: "/learning", label: "Progress", icon: "+" },
];

function XpPill() {
  const { xp, level, streak } = useJavaProgress();
  return (
    <Link to="/java" className="arcade-xp" aria-label={`Level: ${level.name}, ${xp} XP${streak ? `, ${streak}-day streak` : ""}`}>
      <span aria-hidden="true">{level.emoji}</span>
      <span className="arcade-xp__name">{level.name}</span>
      <span className="arcade-xp__num">{xp} XP</span>
      {streak ? <span className="arcade-xp__streak">🔥 {streak}</span> : null}
    </Link>
  );
}

/**
 * The Backend Arcade: Java backend interview topics as cards, labs and games.
 * Lazily loaded like the DSA Arcade, and shares its chrome.
 */
export default function JavaArcade() {
  return (
    <JavaProgressProvider>
      <div className="arcade jarcade">
        <div className="container">
          <nav className="arcade-nav" aria-label="Backend Arcade">
            <Link to="/java" className="arcade-nav__brand">
              <span aria-hidden="true">☕</span> Backend Arcade
            </Link>
            <div className="arcade-nav__links">
              {LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => "arcade-nav__link" + (isActive ? " is-active" : "")}>
                  <span aria-hidden="true">{link.icon}</span> {link.label}
                </NavLink>
              ))}
            </div>
            <XpPill />
          </nav>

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
            <Route path="simulator" element={<Simulator />} />
            <Route path="interview" element={<Suspense fallback={<p role="status">Opening interview questions…</p>}><InterviewBank /></Suspense>} />
            <Route path=":worldId" element={<WorldPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </div>
    </JavaProgressProvider>
  );
}
import { lazy, Suspense } from "react";
