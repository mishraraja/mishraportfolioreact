import { useReadingLine } from "../hooks/usePassage";
import { WalkArt, followRoute } from "./WalkArt";
import { useScrollStory } from "../hooks/useScrollStory";
import { lazy, Suspense } from "react";
import { profile } from "../data/profile";
import { EngineeringAtlas } from "../components/orbital/EngineeringAtlas";
import "./About.css";

const ChessStudy = lazy(()=>import("./ChessStudy"));

const career = [
  ["2017", "Lab appointments", "I started with the booking screens for a pathology lab. Patients could choose an appointment and look up results from earlier visits."],
  ["2020 / 2021", "Desktop applications", "I built a campus gate log in Java Swing, then an office app for assigning tasks and recording meeting notes."],
  ["2022 onwards", "University admissions", profile.bio[1]]
];

export function About() {
  const readingLine = useReadingLine();
  const {ref,step}=useScrollStory(3,followRoute);
  return <section id="about" className="about section">
    <div className="container">
      <div className="intro-hold"><div className="about-intro" ref={ref} data-step={step}>
        <div>
          <span className="eyebrow">01 / About Raja</span>
          <h2>How I got into backend work</h2>
          <div className="story-variants">{career.map(([year,title,detail],i)=>
            <div key={year} className="story-frame" aria-hidden={step!==i}>
              <span className="career-date">{year}</span><h3>{title}</h3><p>{detail}</p>
            </div>)}</div>
          <ol className="story-transcript">{career.slice(0,-1).map(([year,title,text])=>
            <li key={year}><strong>{year} / {title}</strong> {text}</li>)}</ol>
        </div>
        <WalkArt kind="career" step={step}/>
      </div></div>
        <div className="about-notes" ref={readingLine}>
          <h3>Education</h3>
          <p>{profile.education.degree} · {profile.education.period}</p>
          <h3>Outside work</h3>
          <p>I like reading, travelling and playing chess. Here’s a position from a Lichess puzzle.</p>
          <details className="optional-exploration"><summary>My technical skills</summary><EngineeringAtlas /></details>
        </div>
      <Suspense fallback={<div className="study-track" aria-busy="true">Loading chess position…</div>}><ChessStudy /></Suspense>
    </div>
  </section>;
}
