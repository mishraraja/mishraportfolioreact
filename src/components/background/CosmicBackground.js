import { useExperience } from "../../context/ExperienceContext";
import { useEffect, useRef, useState } from "react";
import { useScrollLocked } from "../../hooks/useLockBodyScroll";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import "./CosmicBackground.css";
import { SolarSystem } from "./SolarSystem";
import { Comets } from "./Comets";
import { useLocation } from "react-router-dom";

/** The sky is painted on resize/theme change, never in a scrolling frame loop. */
export function CosmicBackground() {
  const { reading } = useExperience();
  return !reading.focus ? <Sky /> : <div className="theme-paper" aria-hidden="true" />;
}

function Sky() {
  const { pathname } = useLocation();
  const canvasRef = useRef(null);
  const locked = useScrollLocked();
  const reduced = useReducedMotion();
  const [hidden, setHidden] = useState(() => document.hidden);
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  const home = pathname === "/";
  useEffect(() => {
    const hero = home && document.querySelector("#home .orbit-track");
    if (!hero || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0));
    observer.observe(hero);
    return () => observer.disconnect();
  }, [home]);
  const animate = !reduced && !hidden && !locked;
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.("2d");
    if (!ctx) return undefined;
    let frame = null;
    function draw() {
      frame = null;
      const width = window.innerWidth, height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const tokens = getComputedStyle(document.documentElement);
      const colours = ["--color-star", "--color-accent", "--color-accent-3"].map((name) => tokens.getPropertyValue(name).trim());
      const count = Math.min(150, Math.round(width * height / 8000));
      let seed = 131297;
      const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < count; i++) {
        const x = random() * width, y = random() * height;
        const radius = .5 + random() * 1.1;
        ctx.globalAlpha = .18 + random() * .4;
        ctx.fillStyle = colours[i % 11 === 0 ? 2 : i % 7 === 0 ? 1 : 0] || "#c8bddf";
        ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function schedule() { if (frame === null) frame = requestAnimationFrame(draw); }
    const observer = new MutationObserver(schedule);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-retro"] });
    draw();
    window.addEventListener("resize", schedule, { passive: true });
    return () => { if (frame !== null) cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("resize", schedule); };
  }, []);
  const homeClass = pathname === "/" ? " cosmos--home" : "";
  return <><div className={"cosmos" + homeClass} aria-hidden="true">
    <div className="cosmos__nebula" /><div className="cosmos__grid" />
    <canvas className="cosmos__stars" ref={canvasRef} />
    <Comets animated={animate} />
    <div className="cosmos__vignette" />
  </div><div className={"cosmos-orbits" + homeClass} data-past={home && pastHero} aria-hidden="true"><div className="cosmos-orbits__anchor"><SolarSystem home={home} animated={animate} background={home && pastHero} /></div></div></>;
}
