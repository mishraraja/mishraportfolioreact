import { useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import "./CircuitCity.css";

const stops = [
  { x: 184, y: 490, name: "Gateway", code: "POST /orders", title: "One tap starts a request.", text: "When you place an order, the app sends the items and quantities to an API gateway. The gateway checks your access token and routes the request to the order service." },
  { x: 458, y: 332, name: "Spring Boot", code: "OrderService.create()", title: "The service checks the order.", text: "A Spring Boot controller reads the request. The service checks that each quantity is positive and calculates the total using prices from the store." },
  { x: 744, y: 497, name: "PostgreSQL", code: "COMMIT", title: "Two writes, one transaction.", text: "The service reserves stock and saves the order in PostgreSQL. If either operation fails, the transaction rolls back both changes." },
  { x: 1018, y: 339, name: "Response", code: "201 Created", title: "Your order is confirmed.", text: "After the transaction commits, the service returns the new order ID through the gateway. The app can now show your confirmation." },
];

const clamp = n => Math.min(1, Math.max(0, n));

function useJourney(scene, steps, reduced) {
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const panel = scene.current;
    const world = panel.querySelector(".city-world");
    const packet = panel.querySelector(".city-packet");
    const trail = panel.querySelector(".city-trail");
    const caption = panel.querySelector(".city-caption");
    const cards = Array.from(steps.current.children);
    let frame, active, previousTime, position, target, dirty;
    function measure() {
      // Each milestone lines up with the paragraph the visitor is reading.
      const rect = panel.getBoundingClientRect();
      const mobile = window.matchMedia("(max-width:760px)").matches;
      const line = mobile ? (rect.bottom + window.innerHeight) / 2 : window.innerHeight * .52;
      const offsets = cards.map(card => {
        const box = card.getBoundingClientRect();
        return box.top + box.height / 2 - line;
      });
      const intro = mobile
        ? clamp(1 - (rect.top - 64) / (window.innerHeight * .54))
        : clamp(1 - offsets[0] / (window.innerHeight * .78));
      let progress = 0;
      for (let i = 1; i < offsets.length; i++) {
        progress += clamp(-offsets[i-1] / Math.max(1, offsets[i] - offsets[i-1]));
      }
      return intro - 1 + progress;
    }
    // Ease just the camera and packet. The browser owns scrolling and focus.
    function draw(time) {
      frame = null;
      if (dirty) target = measure();
      dirty = false;
      const elapsed = previousTime == null ? 0 : Math.min(50, time - previousTime);
      previousTime = time;
      if (position == null || Math.abs(target - position) < .001) position = target;
      else {
        position += (target - position) * (1 - Math.exp(-elapsed / 74));
        frame = requestAnimationFrame(draw);
      }
      const intro = clamp(position + 1);
      const progress = Math.max(0, position);
      const index = Math.min(stops.length - 2, Math.floor(progress));
      const a = stops[index], b = stops[index + 1];
      const mix = clamp((progress - index - .2) / .6);
      const x = a.x + (b.x - a.x) * mix;
      const y = a.y + (b.y - a.y) * mix;
      const zoom = .61 + intro * (.55 - .18 * Math.sin(Math.PI * mix));
      const cx = 600 + (x - 600) * intro;
      const cy = 395 + (y - 36 - 395) * intro;
      world.setAttribute("transform", `translate(380 275) scale(${zoom}) translate(${-cx} ${-cy})`);
      packet.setAttribute("transform", `translate(${x} ${y})`);
      trail.style.strokeDashoffset = 1 - (index + mix) / (stops.length - 1);
      const current = intro < .8 ? -1 : Math.round(progress);
      if (active !== current) {
        active = current;
        panel.dataset.stop = current;
        caption.textContent = current < 0 ? "Scroll to follow the request \u2193" : "0" + (current + 1) + " / 04    " + stops[current].code;
        cards.forEach((card, i) => card.toggleAttribute("data-current", i === current));
      }
    }
    function schedule() {
      dirty = true;
      if (frame == null) frame = requestAnimationFrame(draw);
    }
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", schedule, { passive: true });
        schedule();
      } else {
        window.removeEventListener("scroll", schedule);
        cancelAnimationFrame(frame);
        // Settle at the boundary even on a jump that skips the whole scene.
        frame = previousTime = position = null;
        schedule();
      }
    });
    visibility.observe(panel);
    const resize = window.ResizeObserver && new ResizeObserver(schedule);
    resize?.observe(steps.current);
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cards.forEach(card => card.removeAttribute("data-current"));
      visibility.disconnect();
      resize?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule);
    };
  }, [scene, steps, reduced]);
}

function Tower({ x, y, height, width = 26 }) {
  const w = width, d = w * .57;
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M${-w} 0 V${-height} l${w} ${d} v${height}Z`} fill="url(#city-wall)" />
    <path d={`M${w} 0 V${-height} l${-w} ${d} v${height}Z`} fill="#091d33"/>
    <path d={`M${-w} ${-height} l${w} ${-d} ${w} ${d} ${-w} ${d}Z`} fill="#23506a" stroke="#396785"/>
    <path d={`M${-w+4} ${9-height} l${w-7} ${d-4} m7 0 l${w-7} ${4-d}`} stroke="#53cbc7" strokeWidth="2"/>
  </g>;
}

function Station({ stop, index }) {
  const { x, y, name } = stop;
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-98 0V14L0 70 98 14V0" fill="#07182e" stroke="#257999" strokeWidth="2"/>
    <path d="M-98 0 0-56 98 0 0 56Z" fill="#173d55" stroke="#62f6e3" strokeWidth="2"/>
    <path d="M-82 0 0-47 82 0 0 47Z" fill="#0c243a" stroke="#37849a"/>
    <g transform="translate(0 -32)">
      {index === 0 && <>
        <Tower x={-35} y={2} height={84} width={18}/><Tower x={35} y={2} height={84} width={18}/>
        <path d="M-34-65Q0-98 34-65M-34-50Q0-83 34-50" fill="none" stroke="#60fbe2" strokeWidth="4"/>
      </>}
      {index === 1 && [-44,0,44].map((u,i)=><Tower key={u} x={u} y={i===1?10:-9} height={i===1?118:65} width={22}/>)}
      {index === 2 && [0,-30,-60].map(v=><g key={v} transform={`translate(0 ${v})`}>
        <path d="M-48-22V0A48 19 0 0 0 48 0V-22" fill="url(#city-metal)" stroke="#69e5ec"/>
        <ellipse cy="-22" rx="48" ry="19" fill="#245378" stroke="#85edff" strokeWidth="2"/>
        <circle cx="23" cy="4" r="3" fill="#ffcc78"/>
      </g>)}
      {index === 3 && <g transform="skewY(-12)">
        <rect x="-47" y="-94" width="94" height="95" rx="16" fill="#104354" stroke="#72ffe0" strokeWidth="4"/>
        <path d="M-23-48 -5-30 26-63" fill="none" stroke="#72ffe0" strokeWidth="9"/>
      </g>}
    </g>
    <g className="station-label" data-index={index} transform="translate(0 101)">
      <rect x="-110" y="-24" width="220" height="48" rx="11" fill="#0c2037" stroke="#45738a" strokeWidth="2"/>
      <text textAnchor="middle" y="9" fontSize="26" fontWeight="600" fill="#e5ffff">{name}</text>
    </g>
  </g>;
}

const points = stops.map(s => s.x + "," + s.y).join(" ");

function CityMap() {
  return <svg viewBox="0 0 760 550" width="100%" height="100%" focusable="false">
    <defs>
      <pattern id="city-grid" width="100" height="58" patternUnits="userSpaceOnUse">
        <path d="M0 29 50 0 100 29 50 58Z" stroke="#1a4058" fill="none"/>
        <circle cx="50" r="2" fill="#47849c"/>
      </pattern>
      <pattern id="city-wall" width="9" height="12" patternUnits="userSpaceOnUse" patternTransform="skewY(30)">
        <rect width="9" height="12" fill="#163855"/><rect width="5" height="3" fill="#36748d"/>
      </pattern>
      <linearGradient id="city-metal"><stop stopColor="#0e354b"/><stop offset=".34" stopColor="#3992ac"/><stop offset="1" stopColor="#112843"/></linearGradient>
      <radialGradient id="city-glow"><stop stopColor="#ffbe54"/><stop offset="1" stopColor="#ff9823" stopOpacity="0"/></radialGradient>
    </defs>
    <g className="city-world" transform="translate(380 275) scale(.61) translate(-600 -395)">
      <rect x="-400" y="-400" width="2000" height="1600" fill="url(#city-grid)"/>
      <g opacity=".6">{Array.from({length:48},(_,i)=>{
        const x = (i * 193) % 1400 - 100;
        const y = i<24 ? 70 + (i * 53) % 135 : 690 + (i * 59) % 160;
        return <Tower key={i} x={x} y={y} height={27 + i*47%112} width={16+i*7%17}/>;
      })}</g>
      <g fill="none" strokeLinejoin="round">
        <polyline points={points} stroke="#09182b" strokeWidth="52"/>
        <polyline points={points} stroke="#234962" strokeWidth="38"/>
        <polyline points={points} stroke="#0c233b" strokeWidth="30"/>
        <polyline points={points} stroke="#7798b4" strokeWidth="3" strokeDasharray="10 10"/>
        <polyline className="city-trail" points={points} pathLength="1" stroke="#54edda" strokeWidth="7" strokeDasharray="1"/>
      </g>
      {stops.map((stop,i)=><Station key={stop.name} stop={stop} index={i}/>)}
      <g className="city-packet" transform="translate(184 490)">
        <circle r="45" fill="url(#city-glow)"/><circle r="19" stroke="#ffce82" fill="none" strokeWidth="2"/>
        <circle r="10" fill="#fff8dc" stroke="#ffbc54" strokeWidth="4"/>
      </g>
    </g>
  </svg>;
}

export default function CircuitCity() {
  const reduced = useReducedMotion();
  const scene = useRef(null), steps = useRef(null);
  useJourney(scene, steps, reduced);
  return <section aria-labelledby="journey-title">
    <div className="city-story">
      <div className="city-intro">
        <span className="eyebrow">Request walkthrough</span>
        <h2 id="journey-title">What happens after you place an order?</h2>
        <p>Follow one request from the first tap to the confirmation on your screen.</p>
        <a href="#journey-end">Skip walkthrough <span aria-hidden="true">{"\u2193"}</span></a>
      </div>
      <div className="city-scene" data-static={reduced} aria-hidden="true" ref={scene} key={String(reduced)}>
        <div className="city-legend">Circuit City <span>Order request</span></div>
        <CityMap />
        <div className="city-caption">{reduced ? "Request path" : "Scroll to follow the request ↓"}</div>
      </div>
      <ol className="city-steps" aria-label="How an order is processed" ref={steps}>
        {stops.map((stop,i)=><li key={stop.name}>
          <span>0{i+1} / {stop.name}</span>
          <h3>{stop.title}</h3>
          <p>{stop.text}</p>
          <code>{stop.code}</code>
        </li>)}
      </ol>
    </div>
    <div className="city-finish" id="journey-end" tabIndex={-1}><span aria-hidden="true">&#10003;</span> Order confirmed</div>
  </section>;
}
