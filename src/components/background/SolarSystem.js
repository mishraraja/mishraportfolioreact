import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "../../hooks/useReducedMotion";

const PLANETS = [
  { name: "Mercury", orbit: 92, radius: 5, period: 32, color: "#b6a99a", phase: .4 },
  { name: "Venus", orbit: 142, radius: 9, period: 48, color: "#dfb978", phase: 2.3 },
  { name: "Earth", orbit: 198, radius: 10, period: 64, color: "#4eace0", phase: 5.4 },
  { name: "Mars", orbit: 256, radius: 7, period: 88, color: "#e08762", phase: 3.6 },
  { name: "Jupiter", orbit: 350, radius: 25, period: 130, color: "#dbb18c", phase: .9 },
  { name: "Saturn", orbit: 445, radius: 20, period: 165, color: "#e3c894", phase: 4.3 },
  { name: "Uranus", orbit: 535, radius: 13, period: 210, color: "#8ecbd1", phase: 2.8 },
  { name: "Neptune", orbit: 620, radius: 13, period: 255, color: "#658de0", phase: 5.9 },
];
const position = (planet, time) => {
  const angle = planet.phase + time / planet.period * Math.PI * 2;
  return `translate(${720 + Math.cos(angle) * planet.orbit} ${450 + Math.sin(angle) * planet.orbit * .48})`;
};

export function SolarSystem() {
  const reduced = useReducedMotion();
  const id = useId().replaceAll(":", "");
  const nodes = useRef([]);
  const time = useRef(0);
  const [hidden, setHidden] = useState(() => document.hidden);
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  useEffect(() => {
    if (reduced || hidden) return undefined;
    let frame;
    let last = performance.now();
    function draw(now) {
      if (now - last >= 1000 / 24) {
        time.current += Math.min((now - last) / 1000, .1);
        last = now;
        PLANETS.forEach((planet, index) => nodes.current[index]?.setAttribute("transform", position(planet, time.current)));
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [reduced, hidden]);
  return <svg className="cosmos-solar" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false" data-animated={!reduced && !hidden}>
    <defs>
      <radialGradient id={`${id}-sun`}><stop stopColor="#fff5d6" /><stop offset=".4" stopColor="#ffd07a" /><stop offset="1" stopColor="#e98739" /></radialGradient>
      <radialGradient id={`${id}-glow`}><stop stopColor="#f9b55e" stopOpacity=".5" /><stop offset=".3" stopColor="#e99450" stopOpacity=".13" /><stop offset="1" stopColor="#e99450" stopOpacity="0" /></radialGradient>
      {PLANETS.map((planet, index) => <radialGradient key={planet.name} id={`${id}-${index}`} cx="30%" cy="25%"><stop stopColor="#fff" stopOpacity=".8" /><stop offset=".4" stopColor={planet.color} /><stop offset="1" stopColor="#1a2440" /></radialGradient>)}
    </defs>
    <g className="cosmos-solar__paths">{PLANETS.map(planet => <ellipse key={planet.name} cx="720" cy="450" rx={planet.orbit} ry={planet.orbit * .48} />)}</g>
    <circle className="cosmos-solar__halo" cx="720" cy="450" r="185" fill={`url(#${id}-glow)`} />
    <circle className="cosmos-solar__sun" cx="720" cy="450" r="34" fill={`url(#${id}-sun)`} />
    {PLANETS.map((planet, index) => <g key={planet.name} data-planet={planet.name} ref={node => { nodes.current[index] = node; }} transform={position(planet, time.current)}>
      {planet.name === "Saturn" && <ellipse rx="36" ry="10" fill="none" stroke="#e3c894" strokeWidth="4" opacity=".65" transform="rotate(-22)" />}
      <circle r={planet.radius} fill={`url(#${id}-${index})`} />
      {planet.name === "Jupiter" && <path d="M-22 -6Q0 0 22 -6M-24 4Q0 10 24 4" fill="none" stroke="#99745d" strokeWidth="3" opacity=".5" />}
    </g>)}
  </svg>;
}
