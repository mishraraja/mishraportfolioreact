import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { connectionPath, diagramLayout, VISUALS } from "./visuals";
import "./FlowDiagram.css";

export function FlowDiagram({ lessonId, trace, index = 0, onExplore }) {
  const visual = VISUALS[lessonId];
  const edges = visual.edges.filter((edge) => !edge.status || !trace || trace.frames.at(-1).snapshot.status === edge.status);
  const reduced = useReducedMotion();
  const container = useRef(null);
  const buttons = useRef([]);
  const [compact, setCompact] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const [animate, setAnimate] = useState(true);
  const [selected, setSelected] = useState(visual.nodes[0].id);
  const active = trace ? trace.frames[index].node : selected;
  const positions = diagramLayout(visual.nodes.length, compact);
  const height = compact ? 760 : 450;
  const reached = new Set(trace ? trace.frames.slice(0,index+1).map((frame) => frame.node) : [active]);
  const available = (id) => !trace || trace.frames.some((frame) => frame.node === id);
  const flowing = animate && !reduced && visible && pageVisible;

  useEffect(() => {
    const element = container.current;
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(([entry]) => setCompact(entry.contentRect.width < 520));
    resize?.observe(element);
    setCompact(element.clientWidth < 520);
    const observe = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observe.observe(element);
    const visibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => { resize?.disconnect(); observe.disconnect(); document.removeEventListener("visibilitychange", visibility); };
  }, []);

  function choose(id, keyboard = false) {
    if (trace) onExplore(trace.frames.findIndex((frame) => frame.node === id), { keyboard });
    else setSelected(id);
  }
  function navigate(event, position) {
    const direction = ["ArrowRight","ArrowDown"].includes(event.key) ? 1 : ["ArrowLeft","ArrowUp"].includes(event.key) ? -1 : 0;
    if (!direction) return;
    event.preventDefault(); event.stopPropagation();
    for (let offset=1; offset<=visual.nodes.length; offset++) {
      const next = (position + direction*offset + visual.nodes.length) % visual.nodes.length;
      if (available(visual.nodes[next].id)) { choose(visual.nodes[next].id, true); buttons.current[next]?.focus(); break; }
    }
  }

  return <figure className="ray-diagram" ref={container} data-flowing={flowing ? "true" : "false"} data-compact={compact ? "true" : "false"} aria-label={visual.title}>
    <div className="ray-diagram__heading"><div><span className="eyebrow">Architecture in motion</span><h3>{visual.title}</h3></div><button type="button" className="ray-diagram__motion" disabled={reduced} aria-pressed={animate && !reduced} onClick={() => setAnimate((value) => !value)}>{reduced ? "Motion off" : animate ? "Pause rays" : "Animate rays"}</button></div>
    <div className="ray-diagram__canvas">
      <div className="ray-diagram__grid" aria-hidden="true" />
      <svg className="ray-diagram__rays" viewBox={`0 0 1000 ${height}`} preserveAspectRatio="none" aria-hidden="true">
        {edges.map((edge, number) => {
          const start = positions[visual.nodes.findIndex((node) => node.id === edge.from)];
          const end = positions[visual.nodes.findIndex((node) => node.id === edge.to)];
          const enabled = available(edge.from) && available(edge.to);
          const related = edge.from === active || edge.to === active;
          const path = connectionPath(start,end,edge.returning,height);
          return <g key={number} className={`ray-diagram__edge${edge.returning ? " is-return" : ""}${related ? " is-related" : ""}${!enabled ? " is-blocked" : ""}${reached.has(edge.from) && reached.has(edge.to) ? " is-reached" : ""}`}><path className="ray-diagram__wire" d={path} vectorEffect="non-scaling-stroke" /><path className="ray-diagram__packet" d={path} pathLength="100" vectorEffect="non-scaling-stroke" style={{ animationDelay: `${number * -.31}s` }} /></g>;
        })}
      </svg>
      <div className="ray-diagram__nodes" role="group" aria-label="Diagram components">{visual.nodes.map((node, number) => <button key={node.id} ref={(element) => { buttons.current[number] = element; }} type="button" style={{ left: positions[number][0] + "%", top: positions[number][1] + "%" }} className={`ray-node${active === node.id ? " is-active" : ""}${reached.has(node.id) ? " is-reached" : ""}`} disabled={!available(node.id)} aria-pressed={active === node.id} aria-description={trace ? "Explore this step" : "Explain this component"} onClick={() => choose(node.id)} onKeyDown={(event) => navigate(event,number)}><span className="ray-node__badge" aria-hidden="true">{node.badge}</span><strong>{node.id}</strong><small>{!available(node.id) ? "Not reached" : active === node.id ? "Selected" : reached.has(node.id) && trace ? "Visited" : trace ? "Explore" : "Explain"}</small></button>)}</div>
    </div>
    <figcaption><div className="ray-diagram__legend"><span>→ Forward / dependency</span><span>⇠ Dashed return / outcome</span></div><p>{trace ? "Connections show the architecture; the selected component follows your trace." : visual.nodes.find((node) => node.id === active).detail} Select a component, or use arrow keys between components.</p><ul className="ray-diagram__connections" aria-label="Selected component connections">{edges.filter((edge) => (edge.from === active || edge.to === active) && available(edge.from) && available(edge.to)).map((edge,number) => <li key={number}><strong>{edge.from} → {edge.to}</strong><span>{edge.label}</span></li>)}</ul></figcaption>
  </figure>;
}
