import { lazy, Suspense } from "react";
import { profile } from "../data/profile";
import { EngineeringAtlas } from "../components/orbital/EngineeringAtlas";
import "./About.css";

const ChessStudy = lazy(()=>import("./ChessStudy"));

export function About() {
  return <section id="about" className="about section">
    <div className="container">
      <div className="intro-hold"><div className="about-intro">
        <div>
          <span className="eyebrow">01 / About Raja</span>
          <h2>How I got into backend work</h2>
          <p>{profile.bio[0]}</p>
          <p>{profile.bio[1]}</p>
        </div>
        <div className="about-notes">
          <h3>Education</h3>
          <p>{profile.education.degree} · {profile.education.period}</p>
          <h3>Outside work</h3>
          <p>I like reading, travelling and playing chess. Here’s a position from a Lichess puzzle.</p>
          <details className="optional-exploration"><summary>My technical skills</summary><EngineeringAtlas /></details>
        </div>
      </div></div>
      <Suspense fallback={<div className="study-track" aria-busy="true">Loading chess position…</div>}><ChessStudy /></Suspense>
    </div>
  </section>;
}
