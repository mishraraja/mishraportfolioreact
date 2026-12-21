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
          <h2>From the campus gate to the admissions portal.</h2>
          <p>{profile.bio[0]}</p>
          <p>My first projects included a patient booking screen and desktop tools for campus guards and office staff. Each one taught me to ask what the next person needs to see after someone presses Save.</p>
        </div>
        <div className="about-notes">
          <h3>Education</h3>
          <p>{profile.education.degree} · {profile.education.period}</p>
          <h3>Outside work</h3>
          <p>I read, travel and play chess. On the board, I like working out which moves are still possible after a single change.</p>
          <details className="optional-exploration"><summary>Explore how my engineering skills connect</summary><EngineeringAtlas /></details>
        </div>
      </div></div>
      <Suspense fallback={<div className="study-track" aria-busy="true">Loading chess position…</div>}><ChessStudy /></Suspense>
    </div>
  </section>;
}
