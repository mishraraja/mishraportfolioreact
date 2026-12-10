import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { profile } from "../data/profile";
import { planets } from "../data/solar";
import { useSolarScene } from "../context/SolarSceneContext";
import { useExperience } from "../context/ExperienceContext";
import { SegmentedControl } from "../components/ui/SegmentedControl";
import "./Hero.css";

const OrbitalSystem = lazy(() => import("../components/orbital/OrbitalSystem").then(m => ({ default: m.OrbitalSystem })));
const RequestFlow = lazy(() => import("../components/orbital/RequestFlow").then(m => ({ default: m.RequestFlow })));

export function Hero() {
  const { unlock } = useExperience();
  const { selected, select } = useSolarScene();
  const [exploring, setExploring] = useState(false);
  const [scene, setScene] = useState("flow");
  const sky = useRef(null);
  const planet = planets.find(item => item.name === selected) || planets[2];
  useEffect(() => {
    let frame;
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = sky.current?.getBoundingClientRect();
        if (!rect) return;
        const root = document.documentElement;
        const visible = rect.bottom > 0;
        root.style.setProperty("--sky-top", `${visible ? rect.top - 30 : 80}px`);
        root.style.setProperty("--sky-left", `${rect.left - rect.width * .12}px`);
        root.style.setProperty("--sky-width", `${rect.width * 1.24}px`);
        root.style.setProperty("--sky-height", `${visible ? rect.height + 60 : 450}px`);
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
    discover();
    return () => window.removeEventListener("scroll", discover);
  }, [unlock]);

  return <section id="home" className="welcome section arrival">
    <div className="container arrival__inner">
      <div className="arrival__edition"><span>Raja Mishra / Portfolio</span><span className="arrival__status"><i />{profile.openToWork ? "Open to opportunities" : "Java & Spring Boot"}</span></div>
      <div className="arrival__stage">
        <div className="arrival__copy">
          <p className="arrival__eyebrow">Java backend developer</p>
          <h1 className="hero__name arrival__name" aria-label="Raja Mishra | Java Backend Developer">Raja<span>Mishra<span className="arrival__period">.</span></span></h1>
          <p className="arrival__statement">Solid systems.<br /><span>Endless curiosity.</span></p>
          <p className="arrival__description">I build backend services with Java and Spring Boot. Explore the work, then see how it works.</p>
          <div className="arrival__actions"><a href="#projects" className="arrival__primary">Explore my work <span aria-hidden="true">↗</span></a><Link to="/java/simulator" className="arrival__secondary">Enter the simulator <span aria-hidden="true">↗</span></Link></div>
        </div>
        <aside className="arrival__universe" aria-label="Explore our solar system">
          <div className="arrival__coordinates"><span>01 — Our solar system</span><span>Sun + 8 planets</span></div>
          <div className="arrival__space" ref={sky} aria-hidden="true" />
          <div className="arrival__planet-info" aria-live="polite" aria-atomic="true"><span className="arrival__planet-index">{String(planets.indexOf(planet) + 1).padStart(2, "0")} / 08</span><div><h2>{planet.name}</h2><span>{planet.kind}</span><p>{planet.detail}</p></div></div>
          <div className="arrival__planet-picker" role="group" aria-label="Explore the planets">{planets.map(item => <button key={item.name} aria-label={`Explore ${item.name}`} aria-pressed={selected === item.name} onClick={() => select(item.name)}>{item.name}</button>)}</div>
          <p className="arrival__scale">Orbital illustration · sizes & distances adapted</p>
        </aside>
      </div>
      <div className="arrival__horizon"><a href="#about"><span aria-hidden="true">↓</span> Scroll to discover</a><span>Java · Spring Boot · Distributed systems</span></div>
      <nav className="welcome__studio arrival__paths" aria-label="Start learning">
        <Link to="/java/simulator"><span>01 / Visualise</span><strong>Inside the backend <span aria-hidden="true">↗</span></strong><small>Explore the Java & Spring simulator.</small></Link>
        <Link to="/java"><span>02 / Understand</span><strong>Build your foundations <span aria-hidden="true">↗</span></strong><small>Follow a guided Java learning path.</small></Link>
        <Link to="/dsa"><span>03 / Practise</span><strong>Think in algorithms <span aria-hidden="true">↗</span></strong><small>Work through 75 problems visually.</small></Link>
      </nav>
      <details className="arrival__lab" onToggle={event => setExploring(event.currentTarget.open)}><summary>Explore my technology stack & request flow <span aria-hidden="true">+</span></summary>{exploring && <div className="hero__visual"><SegmentedControl label="System visualisation" value={scene} onChange={setScene} options={[{ id: "flow", label: "Request flow" }, { id: "orbit", label: "Stack orbit" }]} /><Suspense fallback={<p role="status">Loading the explorer…</p>}>{scene === "orbit" ? <OrbitalSystem /> : <RequestFlow />}</Suspense></div>}</details>
    </div>
  </section>;
}
