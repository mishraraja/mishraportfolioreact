import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { profile } from "../data/profile";
import { technologyBodies } from "../data/solar";
import { useSolarScene } from "../context/SolarSceneContext";
import { useExperience } from "../context/ExperienceContext";
import "./Hero.css";

const RequestFlow = lazy(() => import("../components/orbital/RequestFlow").then(m => ({ default: m.RequestFlow })));

export function Hero() {
  const { unlock } = useExperience();
  const { selected, select } = useSolarScene();
  const [exploring, setExploring] = useState(false);
  const sky = useRef(null);
  const technology = technologyBodies.find(item => item.id === selected) || technologyBodies[1];
  useEffect(() => {
    let frame;
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = sky.current?.getBoundingClientRect();
        if (!rect) return;
        const root = document.documentElement;
        const visible = rect.bottom > 0;
        root.style.setProperty("--sky-top", `${visible ? rect.top : 60}px`);
        root.style.setProperty("--sky-left", `${rect.left}px`);
        root.style.setProperty("--sky-width", `${rect.width}px`);
        root.style.setProperty("--sky-height", `${visible ? rect.height : 600}px`);
        root.dataset.solarStage = visible ? "opening" : "reading";
      });
    };
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    if (sky.current) observer?.observe(sky.current);
    window.addEventListener("resize", sync, { passive: true });
    window.addEventListener("scroll", sync, { passive: true });
    sync();
    return () => {
      cancelAnimationFrame(frame); observer?.disconnect();
      window.removeEventListener("resize", sync); window.removeEventListener("scroll", sync);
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
      <div className="arrival__edition"><span>Independent portfolio / Backend engineering</span><span className="arrival__status"><i />{profile.openToWork ? "Open to opportunities" : "Java & Spring Boot"}</span></div>
      <div className="arrival__stage">
        <div className="arrival__copy">
          <p className="arrival__byline">Raja Mishra <span>Java backend developer</span></p>
          <h1 className="hero__name arrival__headline">Built on Java.<br /><span>Connected<br className="arrival__desktop-break" /> by design.</span></h1>
          <p className="arrival__description">Spring Boot services, event-driven systems, and the APIs that connect them.</p>
          <div className="arrival__actions"><a href="#projects" className="arrival__primary">View selected work <span aria-hidden="true">↗</span></a><Link to="/java/simulator" className="arrival__secondary">Explore the simulator <span aria-hidden="true">↗</span></Link></div>
          <a className="arrival__about-link" href="#about">A little about me <span aria-hidden="true">↓</span></a>
        </div>
        <div className="arrival__space" ref={sky} aria-hidden="true" />
        <div className="arrival__orbit-caption"><span className="arrival__crosshair" aria-hidden="true">+</span><span>A connected backend.<br /><strong>One technology at a time.</strong></span></div>
        <div className="arrival__scene-index"><span>01 / The technology universe</span><span>Explore the stack below ↓</span></div>
      </div>
      <div className="arrival__stack">
        <div className="arrival__stack-heading"><span>In my orbit</span><p>Different tools.<br />One connected system.</p></div>
        <div className="arrival__stack-main">
          <div className="arrival__technology-picker" role="group" aria-label="Explore the technology stack">{technologyBodies.map(item => <button key={item.id} aria-label={`Explore ${item.name}`} aria-pressed={selected === item.id} onClick={() => select(item.id)}><span className="arrival__tech-dot" style={{ "--body-color": item.color }} />{item.name}</button>)}</div>
          <div className="arrival__technology-info" aria-live="polite" aria-atomic="true"><h2>{technology.name} <span>{technology.role}</span></h2><p>{technology.detail}</p></div>
        </div>
      </div>
      <nav className="welcome__studio arrival__paths" aria-label="Start learning">
        <Link to="/java/simulator"><span>Explore / 01</span><strong>See the backend work <span aria-hidden="true">↗</span></strong><small>Follow Java & Spring Boot in the simulator.</small></Link>
        <Link to="/java"><span>Understand / 02</span><strong>Build your foundations <span aria-hidden="true">↗</span></strong><small>A guided path through Java.</small></Link>
        <Link to="/dsa"><span>Practise / 03</span><strong>Think in algorithms <span aria-hidden="true">↗</span></strong><small>Work through 75 problems visually.</small></Link>
      </nav>
      <details className="arrival__lab" onToggle={event => setExploring(event.currentTarget.open)}><summary>Follow a request through the system <span aria-hidden="true">+</span></summary>{exploring && <div className="hero__visual"><Suspense fallback={<p role="status">Loading the request explorer…</p>}><RequestFlow /></Suspense></div>}</details>
    </div>
  </section>;
}
