import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { planets as PLANETS } from "../../data/solar";
import { useSolarScene } from "../../context/SolarSceneContext";

const position = (planet, time) => {
  const angle = planet.phase + time / planet.period * Math.PI * 2;
  return `translate(${720 + Math.cos(angle) * planet.orbit} ${450 + Math.sin(angle) * planet.orbit * .48})`;
};

export function SolarSystem() {
  const { selected } = useSolarScene();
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
  return <svg className="cosmos-solar" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid meet" focusable="false" data-animated={!reduced && !hidden}>
    <defs>
      <radialGradient id={`${id}-sun`}><stop stopColor="#fff5d6" /><stop offset=".4" stopColor="#ffd07a" /><stop offset="1" stopColor="#e98739" /></radialGradient>
      <radialGradient id={`${id}-glow`}><stop stopColor="#f9b55e" stopOpacity=".5" /><stop offset=".3" stopColor="#e99450" stopOpacity=".13" /><stop offset="1" stopColor="#e99450" stopOpacity="0" /></radialGradient>
      {PLANETS.map((planet, index) => <radialGradient key={planet.name} id={`${id}-${index}`} cx="30%" cy="25%"><stop stopColor="#fff" stopOpacity=".8" /><stop offset=".4" stopColor={planet.color} /><stop offset="1" stopColor="#1a2440" /></radialGradient>)}
    </defs>
    <g className="cosmos-solar__paths">{PLANETS.map(planet => <ellipse key={planet.name} className={selected === planet.name ? "is-selected" : ""} cx="720" cy="450" rx={planet.orbit} ry={planet.orbit * .48} />)}</g>
    <circle className="cosmos-solar__halo" cx="720" cy="450" r="185" fill={`url(#${id}-glow)`} />
    <circle className="cosmos-solar__sun" cx="720" cy="450" r="48" fill={`url(#${id}-sun)`} />
    <text className="cosmos-solar__label" x="720" y="525">Sun</text>
    {PLANETS.map((planet, index) => <g key={planet.name} data-planet={planet.name} data-selected={selected === planet.name} ref={node => { nodes.current[index] = node; }} transform={position(planet, time.current)}>
      {planet.name === "Saturn" && <ellipse className="cosmos-solar__saturn-rings" rx="53" ry="16" fill="none" stroke="#e3c894" strokeWidth="9" opacity=".7" transform="rotate(-22)" />}
      <circle r={planet.radius} fill={`url(#${id}-${index})`} />
      {planet.name === "Earth" && <path d="M-10 -8L-4 -12 2 -9 0 -3 6 0 3 5 0 10 -4 6 -4 0 -9 -2Z" fill="#9ec89b" opacity=".8" />}
      {planet.name === "Jupiter" && <><path d="M-29 -15Q0 -7 29 -15M-33 -2Q0 5 33 -2M-30 13Q0 20 30 13" fill="none" stroke="#99745d" strokeWidth="5" opacity=".65" /><ellipse cx="12" cy="10" rx="8" ry="4" fill="#b77555" /></>}
      <circle className="cosmos-solar__selection" r={planet.radius + 10} />
      <text className="cosmos-solar__label" y={-(planet.radius + 20)}>{planet.name}</text>
    </g>)}
  </svg>;
}
