import { OrbitControls } from "./OrbitControls";
import { ThemeScene, sceneTitle } from "./ThemeScene";
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { profile } from "../data/profile";
import { technologyBodies } from "../data/solar";
import { useSolarScene } from "../context/SolarSceneContext";
import { useExperience } from "../context/ExperienceContext";
import "./Hero.css";

const CircuitCity = lazy(() => import("./CircuitCity"));
const RequestFlow = lazy(() => import("../components/orbital/RequestFlow").then(m => ({ default: m.RequestFlow })));

export function Hero() {
  const { unlock, theme, reading } = useExperience();
  const city = theme === "circuit";
  const { selected, select } = useSolarScene();
  const [exploring, setExploring] = useState(false);
  const copy = useRef(null);
  const sky = useRef(null);
  const skyBoundary = useRef(null);
  const technology = technologyBodies.find(item => item.id === selected) || technologyBodies[1];
  useLayoutEffect(() => {
    if (city) return undefined;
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
  }, [city]);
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
      <div className="arrival__stage">
        <div className="arrival__copy" ref={copy}>
          <p className="arrival__byline">Raja Mishra <span>Java backend developer</span></p>
          <h1 className="hero__name arrival__headline">Java systems.<br /><span>Inside out.</span></h1>
          <p className="arrival__description">I build Spring Boot APIs and event-driven services. Explore my work, then trace the decisions behind a working system.</p>
          <div className="arrival__actions"><Link to="/java" className="arrival__primary">Explore Java Arcade <span aria-hidden="true">↗</span></Link><a href="#projects" className="arrival__secondary">View selected work <span aria-hidden="true">↗</span></a></div>
          <a className="arrival__about-link" href="#about">A little about me <span aria-hidden="true">↓</span></a>
        </div>
        {city ? (!reading.focus && <Suspense fallback={<div className="city-loading" />}><CircuitCity /></Suspense>) : <>
        <div className="arrival__space" ref={sky} aria-hidden={theme !== "cosmos"}>{theme === "cosmos" ? <OrbitControls /> : <ThemeScene theme={theme}/>}<span className="arrival__sky-boundary" ref={skyBoundary} /></div>
        <div className="arrival__scene-index"><span>01 / {sceneTitle(theme)}</span><span>Explore the stack below ↓</span></div>
        </>}
      </div>
      <div className="arrival__reading">
        <div className="arrival__stack">
          <div className="arrival__stack-heading"><span>{theme === "cosmos" ? "In my orbit" : "My stack"}</span><p>Choose a tool.<br />See its role.</p></div>
          <div className="arrival__stack-main">
            <div className="arrival__technology-picker" role="group" aria-label="Explore the technology stack">{technologyBodies.map(item => <button key={item.id} aria-label={`Explore ${item.name}`} aria-pressed={selected === item.id} onClick={() => select(item.id)}><span className="arrival__tech-dot" style={{ "--body-color": item.color }} />{item.name}</button>)}</div>
            <div className="arrival__technology-info" aria-live="polite" aria-atomic="true"><h2>{technology.name} <span>{technology.role}</span></h2><p>{technology.detail}</p></div>
          </div>
        </div>
        <nav className="welcome__studio arrival__paths" aria-label="Start learning">
          <Link to="/java/simulator"><span>Explore / 01</span><strong>See the backend work <span aria-hidden="true">↗</span></strong><small>Follow Java & Spring Boot in the simulator.</small></Link>
          <Link to="/java"><span>Understand / 02</span><strong>Build your foundations <span aria-hidden="true">↗</span></strong><small>A guided path through Java.</small></Link>
          <Link to="/dsa"><span>Practise / 03</span><strong>Think in algorithms <span aria-hidden="true">↗</span></strong><small>Work through 75 problems visually.</small></Link>
          <Link to="/gate"><span>Prepare / 04</span><strong>Study for GATE CS <span aria-hidden="true">↗</span></strong><small>Read, practise and sit timed exams.</small></Link>
        </nav>
        <details className="arrival__lab" onToggle={event => setExploring(event.currentTarget.open)}><summary>Follow a request through the system <span aria-hidden="true">+</span></summary>{exploring && <div className="hero__visual"><Suspense fallback={<p role="status">Loading the request explorer…</p>}><RequestFlow /></Suspense></div>}</details>
      </div>
    </div>
  </section>;
}
