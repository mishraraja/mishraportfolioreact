import { useCallback, useLayoutEffect, useState } from "react";
import { Sky } from "./Sky";
import { usePassage } from "../hooks/usePassage";
import { useReducedMotion } from "../hooks/useReducedMotion";

const steps = {
  approach: ["01", "At the gate", "The guard checks the arriving bus against the campus permit list."],
  verified: ["02", "Permit verified", "The permit matches. The barrier opens and the bus can enter."],
  entered: ["03", "Entry recorded", "The entry goes into the Oracle database. The guard can record the exit when the bus leaves."],
  denied: ["02", "No permit found", "The barrier stays down. Show a valid permit to continue."]
};

const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => x * x * (3 - 2 * x);

function draw(stage, valid) {
  const track = stage.parentElement;
  const distance = track.offsetHeight - stage.offsetHeight;
  const p = distance > 0 ? clamp(stage.offsetTop / distance) : 1;
  const svg = stage.querySelector(":scope > svg");
  const width = svg.viewBox.baseVal.width;
  const approach = 1 - (1 - clamp(p / .29)) ** 2;
  const lift = valid ? ease(clamp((p - .31) / .13)) : 0;
  const cross = valid ? ease(clamp((p - .44) / .52)) : 0;
  const start = Math.min(0, 340 - width / 2);
  const end = Math.max(430, 100 + width / 2);
  const x = start + (100 - start) * approach + (end - 100) * cross;
  // Follow the shuttle more closely as the viewport narrows.
  const follow = .8 * clamp((750 - width) / 450);
  const camera = 300 + (x + 102 - 300) * follow;
  svg.viewBox.baseVal.x = camera - width / 2;
  svg.querySelector(".campus-hills").setAttribute("transform", "translate(" + ((camera - 300) * .55) + " 0)");
  svg.querySelector(".shuttle").setAttribute("transform", "translate(" + x + " 0)");
  svg.querySelector(".barrier").setAttribute("transform", "rotate(" + lift * 86 + " 281 154)");
  svg.querySelectorAll(".wheel").forEach(wheel => {
    wheel.style.transform = "rotate(" + ((x - start) / 12) + "rad)";
  });
  stage.style.setProperty("--progress", p);
  return approach < 1 ? "approach" : !valid ? "denied" : cross < .68 ? "verified" : "entered";
}

function CampusArt() {
  return <svg viewBox="0 0 600 224" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs>
      <linearGradient id="campus-glass" x2="0" y2="1">
        <stop stopColor="#254457"/><stop offset="1" stopColor="#71a2a9"/>
      </linearGradient>
      <linearGradient id="campus-asphalt" x2="0" y2="1">
        <stop stopColor="#546275"/><stop offset="1" stopColor="#202e43"/>
      </linearGradient>
      <pattern id="campus-windows" width="25" height="31" patternUnits="userSpaceOnUse">
        <path fill="url(#campus-glass)" d="M4 3h16v22H4z"/>
        <path stroke="#fff0cc" d="M12 3v22M4 10h16M2 25h20"/>
      </pattern>
      <pattern id="campus-fence" width="15" height="25" patternUnits="userSpaceOnUse">
        <path d="M3 0v25M0 5h15M0 18h15" stroke="#274952" strokeWidth="1.8"/>
      </pattern>
    </defs>
    <g className="campus-hills">
      <path fill="#8ab4b5" d="M-2000 160V98H-180L-40 62 46 91 161 35 327 98 480 55 588 87 704 44 854 97H2600v63Z"/>
      <path fill="#507f82" d="M-2000 160V120H-120L72 82 174 111 310 71 483 117 653 63 786 108H2600v52Z"/>
    </g>
    <g className="campus-buildings">
      {[-160,375,709].map(left=><g key={left} transform={"translate("+left+" 0)"}>
        <path fill="#ba7151" d="M0 60h228v95H0z"/>
        <path fill="url(#campus-windows)" d="M2 63h222v89H2z"/>
        <path d="M-4 60h236M0 92h228M0 123h228" stroke="#ffe1b7" strokeWidth="4"/>
        <path fill="#ebc699" d="M76 54h75v101H76z"/>
        <path fill="#984d3a" d="M65 56l49-29 49 29Z"/>
        <path fill="#fef2d0" d="M75 57h78v5H75zM81 65h65v16H81z"/>
        <text x="114" y="76" fill="#2a4052" fontSize="8" fontWeight="700" textAnchor="middle" letterSpacing="1">CAMPUS</text>
        <path fill="#344959" d="M95 155v-39a19 19 0 0 1 38 0v39Z"/>
        <path d="M84 86v67M144 86v67" stroke="#fff0cd" strokeWidth="8"/>
        <circle cx="114" cy="46" r="7" fill="#fff0cc"/><path d="M114 41v5l4 2" fill="none" stroke="#283d48"/>
      </g>)}
      <path fill="#43776a" d="M-2000 139H2600v20H-2000z"/>
      <path fill="url(#campus-fence)" d="M-2000 128H232v26H-2000zM339 128H2600v26H339z"/>
      {[-225,-66,18,90,153,211,351,398,576,638,692,752,968].map((x,i)=><g key={x} transform={"translate("+x+" 155) scale("+(i % 2 ? .83 : 1)+")"}>
        <path d="M0 0V-58" stroke="#654337" strokeWidth="6"/>
        <ellipse cy="-64" rx="22" ry="41" fill="#338275"/>
        <path d="M0-105v82Q45-57 0-105" fill="#195b56"/>
        <path d="M0-8v-66M0-38l-12-13M0-56l10-10" stroke="#1b4b45" fill="none" strokeWidth="2"/>
      </g>)}
    </g>
    <path fill="url(#campus-asphalt)" d="M-2000 156H2600v70H-2000Z"/>
    <path d="M-2000 156H2600" stroke="#eee0ca" strokeWidth="5" />
    <path d="M-2000 209H2600" stroke="#eae6d9" strokeWidth="2" strokeDasharray="25 18"/>
    <path d="M264 154V92h66v62Z" fill="#ffedc7"/><path d="M258 90h78v8h-78Z" fill="#1f4051"/>
    <path d="M270 103h54v23h-54Z" fill="url(#campus-glass)"/>
    <text x="307" y="138" fill="#1c364a" fontSize="7" fontWeight="700" textAnchor="middle">SECURITY</text>
      <g className="barrier">
        <path d="M191 154h90" stroke="white" strokeWidth="9"/>
        <path d="M191 154h90" stroke="#df533a" strokeWidth="9" strokeDasharray="12 12"/>
      </g>
      <rect x="272" y="143" width="18" height="47" rx="3" fill="#192937"/>
      <circle className="gate-light" cx="281" cy="154" r="5"/>
      <g className="shuttle">
        <ellipse cx="78" cy="195" rx="81" ry="6" fill="#101b30" opacity=".48"/>
        <rect y="128" width="154" height="55" rx="9" fill="#ffc346" stroke="#744c1f" strokeWidth="2"/>
        <path d="M6 164h144M6 174h123" stroke="#c06729" strokeWidth="3"/>
        {[6,25,44,63,82,101,132].map(x=><rect key={x} x={x} y="135" width="16" height="21" rx="3" fill="#203b54"/>)}
        {[7,26,45,64,83,102].map(x=><path key={x} d={`M${x} 136h13l-12 17Z`} fill="#aadaec" opacity=".32"/>)}
        <rect x="118" y="135" width="11" height="42" rx="2" fill="#375169"/>
        <path d="M3 170h6" stroke="#c94232" strokeWidth="5"/>
        <path d="M8 130h138" stroke="#fff1b1" strokeWidth="3"/>
        <path d="M149 171h6" stroke="#fff8d7" strokeWidth="6"/>
        {[29,110].map(x=><g key={x} transform={`translate(${x} 183)`}><g className="wheel"><circle r="12" fill="#142334"/><circle r="7" fill="#e3e8e9"/><path d="M-5 0h10M0-5V5" stroke="#556374" strokeWidth="2"/></g></g>)}
      </g>
  </svg>;
}

export function CampusGate({ project, index }) {
  const [valid, setValid] = useState(true);
  const [exited,setExited] = useState(false);
  const [phase, setPhase] = useState("approach");
  const reduced = useReducedMotion();
  const drive = useCallback(stage => setPhase(draw(stage, valid)), [valid]);
  const scene = usePassage(drive);
  useLayoutEffect(() => {
    const stage = scene.current;
    const svg = stage.querySelector(":scope > svg");
    function resize() {
      svg.viewBox.baseVal.width = Math.max(300, 224 * svg.clientWidth / Math.max(1, svg.clientHeight));
      drive(stage);
    }
    resize();
    const observer = window.ResizeObserver && new ResizeObserver(resize);
    observer?.observe(svg);
    return () => observer?.disconnect();
  }, [scene, drive, reduced]);
  const closed = phase==="entered" && exited;
  const [number, title, copy] = closed ? ["03","Visit closed","The guard matches the exit to the open visit. The log keeps both timestamps under the same token."] : steps[phase];
  return (
    <div className="project-stage gate-demo" ref={scene} data-phase={phase}>
      <div className="campus-sky">
        <div>
          <span className="campus-label">0{index+1} / Desktop project &middot; Interactive example</span>
          <h3>{project.title}</h3>
        </div>
        <div className="campus-chapter">
          <strong><span>{number} / 03</span> {title}</strong>
          <p>{copy}</p>
        </div>
      </div>
      <Sky />
      <CampusArt />
      <div className="campus-controls">
        <div className="campus-meter" aria-hidden="true" />
        <button type="button" onClick={()=>{setExited(false);setValid(v=>!v);}}>{valid ? "Try without permit" : "Show permit"}</button>
        <span role="status">{!valid ? "Denied / No entry saved" : phase==="approach" ? "Checking permit P-17" : phase==="verified" ? "Token T-42 issued" : closed ? "T-42 / 08:15 in / 15:20 out" : "T-42 / 08:15 in / On campus"}</span>
        {phase==="entered" && <button onClick={()=>setExited(v=>!v)}>{closed?"Reset exit":"Record exit"}</button>}
        <a href={"#"+project.id+"-details"}>Project details &darr;</a>
      </div>
    </div>
  );
}
