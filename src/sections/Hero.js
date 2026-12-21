import { useReadingLine } from "../hooks/usePassage";
import { OrbitControls } from "./OrbitControls";
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { profile } from "../data/profile";
import { technologyBodies } from "../data/solar";
import { useSolarScene } from "../context/SolarSceneContext";
import { useExperience } from "../context/ExperienceContext";
import "./Hero.css";
import "./Journey.css";
import { useScrollStory } from "../hooks/useScrollStory";
import "./Scroll.css";

import CircuitCity from "./CircuitCity";
const RequestFlow = lazy(() => import("../components/orbital/RequestFlow").then(m => ({ default: m.RequestFlow })));

const examples = {
  java: 'record Application(String studentId, String course) {}',
  spring: '@PostMapping("/applications")',
  postgres: 'SELECT course FROM applications WHERE student_id = $1;',
  kafka: 'ApplicationSubmitted  \u2192  notification service',
  aws: 'Browser  \u2192  load balancer  \u2192  application',
  react: 'Submit form  \u2192  POST  \u2192  show reference number'
};

export function Hero() {
  const readingLine = useReadingLine();
  const { unlock } = useExperience();
  const { select } = useSolarScene();
  const { ref, step } = useScrollStory(technologyBodies.length);
  const opening = useScrollStory(1);
  const copy = useRef(null);
  const sky = useRef(null);
  const skyBoundary = useRef(null);
  const technology = technologyBodies[step];
  useEffect(()=>{ select(technology.id); },[select,technology]);
  useLayoutEffect(() => {
    let frame;
    let lastBounds = "";
    const updateStage = top => {
      const stage = top < 96 ? "reading" : "opening";
      if (document.documentElement.dataset.solarStage !== stage) document.documentElement.dataset.solarStage = stage;
    };
    const measure = () => {
      const rect = sky.current?.getBoundingClientRect();
      if (!rect) return;
      if (skyBoundary.current) updateStage(skyBoundary.current.getBoundingClientRect().top);
      const root = document.documentElement;
      // Measure document geometry only on layout changes. Native sticky
      // positioning follows scrolling without JS writes or a size reset.
      const bounds = [rect.top + window.scrollY, rect.left, rect.width, rect.height].map(value => Math.round(value * 100) / 100);
      const nextBounds = bounds.join(",");
      if (nextBounds === lastBounds) return;
      lastBounds = nextBounds;
      ["top", "left", "width", "height"].forEach((name,index) => root.style.setProperty(`--sky-${name}`, `${bounds[index]}px`));
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    // Mobile text can reflow after fonts load, moving the sky without resizing it.
    if (copy.current) observer?.observe(copy.current);
    if (sky.current) observer?.observe(sky.current);
    // Fade at the start of the sticky scene, before reading content reaches it.
    // A tiny sentinel gives one transition in either direction, without a
    // scroll handler, continuous layout reads or per-frame style writes.
    const visibility = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([entry]) => {
      updateStage(entry.boundingClientRect.top);
    }, { rootMargin: "-96px 0px 0px 0px" }) : null;
    if (skyBoundary.current) visibility?.observe(skyBoundary.current);
    window.addEventListener("resize", sync, { passive: true });
    // Place the scene before the first paint, including in mobile WebKit.
    measure();
    return () => {
      cancelAnimationFrame(frame); observer?.disconnect(); visibility?.disconnect();
      window.removeEventListener("resize", sync);
      delete document.documentElement.dataset.solarStage;
    };
  }, []);
  useEffect(() => {
    const discover = () => {
      if (window.scrollY <= window.innerHeight / 2) return;
      unlock("first-contact");
      window.removeEventListener("scroll", discover);
    };
    window.addEventListener("scroll", discover, { passive: true });
    return () => window.removeEventListener("scroll", discover);
  }, [unlock]);

  return <section id="home" className="welcome section arrival">
    <div className="container arrival__inner">
      <div className="arrival__edition"><span className="arrival__status"><i />{profile.openToWork ? "Open to opportunities" : "Java & Spring Boot"}</span></div>
      <div className="orbit-track">
        <div className="opening-hold"><div className="arrival__stage" ref={opening.ref}>
          <div className="arrival__copy" ref={copy}>
            <p className="arrival__byline">{profile.name}</p>
            <h1 className="hero__name arrival__headline">Java backend<br /><span>developer.</span></h1>
            <p className="arrival__description">I write the Spring Boot services students use to register and apply for university admission.</p>
            <div className="arrival__actions">
              <a href="#projects" className="arrival__primary">Explore my work <span aria-hidden="true">{"\u2193"}</span></a>
              <Link to="/java" className="arrival__secondary">Explore Java Arcade <span aria-hidden="true">{"\u2197"}</span></Link>
            </div>
            <a className="arrival__about-link" href="#about">A little about me <span aria-hidden="true">↓</span></a>
          </div>
          <div className="arrival__space" ref={sky}><OrbitControls /><span className="arrival__sky-boundary" ref={skyBoundary} /></div>
          <div className="arrival__scene-index"><span>01 / Tools I use</span><span>Scroll for examples ↓</span></div>
        </div>
        </div>
        <div className="scroll-run orbit-run"><div className="orbit-passage scroll-scene" ref={ref} data-step={step}>
          <div className="arrival__stack">
            <div className="arrival__stack-heading"><span>In my orbit</span><p>How I use them</p></div>
            <div className="arrival__stack-main">
              <ol className="story-steps orbit-steps">{technologyBodies.map(item=><li key={item.id} aria-current={technology.id===item.id?"step":undefined}>{item.name}</li>)}</ol>
              <ul className="story-transcript">{technologyBodies.map(item=><li key={item.id}>{item.name} / {item.detail}</li>)}</ul>
              <div className="story-variants">{technologyBodies.map((technology,i)=><div aria-hidden={i!==step} className="arrival__technology-info story-frame" key={technology.id}><h2>{technology.name} <span>{technology.role}</span></h2><p>{technology.detail}</p><code className="stack-example">{examples[technology.id]}</code></div>)}</div>
            </div>
          </div>
        </div>
      </div></div>
      <div className="arrival__reading" ref={readingLine}>
        <nav className="welcome__studio arrival__paths" aria-label="Explore this page">
          <a href="#about"><span>01 / About</span><strong>About me</strong><small>My background and a chess puzzle.</small></a>
          <a href="#experience"><span>02 / Experience</span><strong>How I work</strong><small>How the portal handles an application.</small></a>
          <a href="#projects"><span>03 / Projects</span><strong>Selected work</strong><small>Admissions, office tasks, campus security and lab bookings.</small></a>
          <a href="#walkthrough"><span>Interactive walkthrough</span><strong>Inside an order</strong><small>What happens between checkout and confirmation.</small></a>
        </nav>
      </div>
    </div>
  </section>;
}

export function Walkthrough() {
  const { reading } = useExperience();
  const [exploring, setExploring] = useState(false);
  return <div id="walkthrough" className="container walkthrough">
        {!reading.focus && <CircuitCity />}
        <details className="arrival__lab" onToggle={event => setExploring(event.currentTarget.open)}><summary>Try the request simulator <span aria-hidden="true">+</span></summary>{exploring && <div className="hero__visual"><Suspense fallback={<p role="status">Loading the request explorer…</p>}><RequestFlow /></Suspense></div>}</details>
  </div>;
}
