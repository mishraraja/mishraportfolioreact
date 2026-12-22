import { useEffect, useId, useRef } from "react";
import { technologyBodies, technologyCore } from "../../data/solar";
import { useSolarScene } from "../../context/SolarSceneContext";

// Tilt the orbital plane, while keeping labels upright in screen space.
function coordinates(body, time, offset) {
  const angle = body.phase + offset + time / body.period * Math.PI * 2;
  const x = Math.cos(angle) * body.orbit, y = Math.sin(angle) * body.orbit * .48;
  const tilt = -.32;
  return { x: 720 + x * Math.cos(tilt) - y * Math.sin(tilt), y: 470 + x * Math.sin(tilt) + y * Math.cos(tilt) };
}
const transform = (body, time, offset) => {
  const { x, y } = coordinates(body, time, offset);
  return `translate(${x} ${y})`;
};
const ray = (body, time, offset) => {
  const { x, y } = coordinates(body, time, offset);
  return `M720 470Q${(720 + x) / 2 + 20} ${(470 + y) / 2 - 35} ${x} ${y}`;
};

export function SolarSystem({ animated, home, background }) {
  const { selected, angle } = useSolarScene();
  const offset = angle * Math.PI / 180;
  const id = useId().replaceAll(":", "");
  const nodes = useRef([]), rays = useRef([]), time = useRef(0);
  const rotation = useRef(0);
  const active = useRef(selected);
  useEffect(() => { active.current = selected; }, [selected]);
  useEffect(() => {
    if (!animated) return undefined;
    // Keep a steady cadence on 60/90/120 Hz displays, carrying any fractional
    // frame forward instead of losing it at every tick.
    const interval = 1000 / (background ? 15 : 30);
    // Apply the scroll angle independently of the manual drag angle.
    let scrollAngle = 0, targetAngle = 0;
    function updateAngle() {
      const fraction = Math.max(0, window.scrollY / Math.max(1, window.innerHeight * 5));
      targetAngle = (Math.min(1,fraction) + .16*Math.max(0,fraction-1)) * Math.PI * 1.35;
    }
    if (home) {
      updateAngle();
      scrollAngle = targetAngle;
      window.addEventListener("scroll", updateAngle, { passive: true });
    }
    let frame, last = performance.now(), next = last + interval;
    function draw(now) {
      if (now >= next - 1) {
        next = Math.max(next + interval, now + 1);
        const elapsed = Math.min((now - last) / 1000, .1);
        time.current += elapsed * (background ? .6 : 1);
        last = now;
        // A jump to a chosen planet should settle before the next tap.
        if (Math.abs(targetAngle-scrollAngle)>.45) scrollAngle=targetAngle;
        else scrollAngle += (targetAngle - scrollAngle) * (1 - Math.exp(-elapsed * 12));
        rotation.current=scrollAngle;
        const phase = offset + scrollAngle;
        technologyBodies.forEach((body, index) => {
          nodes.current[index]?.setAttribute("transform", transform(body, time.current, phase));
          // Only the selected connection is visible; skip five hidden path
          // recalculations on every animation tick, especially on phones.
          if (body.id === active.current) rays.current[index]?.setAttribute("d", ray(body, time.current, phase));
        });
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateAngle);
    };
  }, [animated, home, offset, background]);

  return <svg className="cosmos-solar" viewBox="0 0 1440 940" preserveAspectRatio="xMidYMid meet" focusable="false" data-animated={animated}>
    <defs>
      <radialGradient id={`${id}-core`} cx="35%" cy="25%"><stop stopColor="#fff6dc" /><stop offset=".5" stopColor="#ffc36c" /><stop offset="1" stopColor="#a64b21" /></radialGradient>
      <radialGradient id={`${id}-halo`}><stop stopColor="#f2a54a" stopOpacity=".32" /><stop offset=".4" stopColor="#f2a54a" stopOpacity=".08" /><stop offset="1" stopColor="#f2a54a" stopOpacity="0" /></radialGradient>
      {technologyBodies.map(body => <radialGradient key={body.id} id={`${id}-${body.id}`} cx="25%" cy="20%"><stop stopColor="#ffffff" stopOpacity=".9" /><stop offset=".4" stopColor={body.color} /><stop offset="1" stopColor="#152039" /></radialGradient>)}
      <linearGradient id={`${id}-sweep`}><stop stopColor="var(--color-accent-3)" stopOpacity="0" /><stop offset=".55" stopColor="var(--color-accent-3)" stopOpacity=".6" /><stop offset="1" stopColor="var(--color-accent)" stopOpacity="0" /></linearGradient>
    </defs>
    <g className="cosmos-solar__paths" transform="rotate(-18.335 720 470)">{technologyBodies.map(body => <ellipse key={body.id} className={selected === body.id ? "is-selected" : ""} cx="720" cy="470" rx={body.orbit} ry={body.orbit * .48} />)}</g>
    <ellipse cx="720" cy="470" rx="680" ry="336" transform="rotate(-18.335 720 470)" fill="none" stroke={`url(#${id}-sweep)`} strokeWidth="2" strokeDasharray="1 13" />
    <g className="cosmos-solar__rays">{technologyBodies.map((body,index) => <path key={body.id} ref={node => { rays.current[index] = node; }} d={ray(body,time.current,offset+rotation.current)} data-active={selected === body.id} />)}</g>
    <circle cx="720" cy="470" r="230" fill={`url(#${id}-halo)`} />
    <g className="cosmos-solar__core">
      <circle className="cosmos-solar__core-rim" cx="720" cy="470" r="73" />
      <circle className="cosmos-solar__sun" cx="720" cy="470" r="61" fill={`url(#${id}-core)`} />
      <text className="cosmos-solar__core-name" x="720" y="479">{technologyCore.name}</text>
      <text className="cosmos-solar__label cosmos-solar__core-caption" x="720" y="575">JAVA VIRTUAL MACHINE</text>
    </g>
    {technologyBodies.map((body,index) => <g key={body.id} data-technology={body.id} data-selected={selected === body.id} ref={node => { nodes.current[index] = node; }} transform={transform(body,time.current,offset+rotation.current)}>
      {body.ring && <ellipse className="cosmos-solar__ring" rx="54" ry="15" fill="none" stroke={body.color} strokeWidth="5" opacity=".7" transform="rotate(-24)" />}
      <circle className="cosmos-solar__selection" r={body.radius + 10} />
      <circle r={body.radius} fill={`url(#${id}-${body.id})`} />
      <text className="cosmos-solar__symbol" y="6">{body.symbol}</text>
      <path className="cosmos-solar__leader" d={`M0 ${-body.radius-8}v-17h28`} />
      <text className="cosmos-solar__label" x="34" y={-body.radius-20} textAnchor="start">{body.name}</text>
    </g>)}
  </svg>;
}
