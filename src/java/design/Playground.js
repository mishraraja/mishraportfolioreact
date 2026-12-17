import { useRef, useState } from "react";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { useTitle } from "../../dsa/useTitle";
import { baseline, simulate } from "./model";
import guide from "./guide.json";
import "./Playground.css";

const scenarios = {
  normal: ["Steady load", {}],
  burst: ["Traffic spike", { traffic: 10000 }],
  server: ["Server crash", { replicas: 2, failure: "server" }],
  database: ["Database outage", { failure: "database" }],
  consumer: ["Consumer stopped", { failure: "consumer" }],
  delay: ["Slow network", { delay: 200 }],
};

const names = ["Users", "Balancer", "Spring Boot", "Kafka", "PostgreSQL", "Redis"];
const slots = names.map((_, i) => [i % 3 * 110 + 55, i < 3 ? 42 : 158]);

function Network({ config, result }) {
  const [order, setOrder] = useState(names.map((_, i) => i));
  const drag = useRef(null);
  const { cache, events, traffic, failure } = config;
  const { live, hits, reads, backlog, missed, rejected } = result;
  const labels = [traffic + " reads", rejected + " rejected", live + " live",
    events ? backlog + " waiting" : "Detached", failure === "database" ? "Offline" : reads + " reads",
    cache ? hits + " hits" : "Bypassed"];
  const edges = [[0, 1], [1, 2], ...(cache ? [[2, 5], [5, 4]] : [[2, 4]]), ...(events ? [[2, 3]] : [])];
  function swap(id, target) {
    setOrder(old => old.map(slot => slot === target ? old[id] : slot === old[id] ? target : slot));
  }
  function drop(event) {
    if (!drag.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = Math.floor(3 * (event.clientX - box.left) / box.width);
    const y = Math.floor(2 * (event.clientY - box.top) / box.height);
    if (x >= 0 && x < 3 && y >= 0 && y < 2) {
      const { id } = drag.current;
      const slot = y * 3 + x;
      swap(id, slot === order[id] ? (slot + 1) % 6 : slot);
    }
    drag.current = null;
  }
  return <div className="sd-map" onPointerUp={drop} onPointerCancel={() => { drag.current = null; }}>
    <svg viewBox="0 0 330 200" preserveAspectRatio="none" aria-hidden="true">
      {edges.map(([a, b]) => {
        const [x, y] = slots[order[a]], [u, v] = slots[order[b]];
        const path = y === v && Math.abs(x - u) > 110
          ? "M" + x + " " + y + " V100 H" + u + " V" + v
          : "M" + x + " " + y + " L" + u + " " + v;
        return <path key={b} d={path} />;
      })}
    </svg>
    {names.map((name, id) => {
      const slot = order[id];
      const warning = [0, rejected, failure === "server", backlog, missed || failure === "database", 0][id];
      return <button key={name} type="button" data-alert={Boolean(warning)}
        aria-label={name + ", " + labels[id] + ". Select to move to the next slot"}
        style={{ left: slots[slot][0] / 3.3 + "%", top: slots[slot][1] / 2 + "%" }}
        onPointerDown={event => {
          drag.current = { id };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onClick={event => { if (!event.detail) swap(id, (slot + 1) % 6); }}>
        {name}<small>{labels[id]}</small>
      </button>;
    })}
  </div>;
}

export default function Playground() {
  useTitle("System design playground", "Simulate traffic, caching, scaling and outages in a Spring Boot service.");
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [scenario, setScenario] = useState("normal");
  const [config, setConfig] = useState(baseline);
  const [version, setVersion] = useState(0);
  const result = simulate(config);
  const { served, rejected, missed, latency, backlog } = result;
  function choose(key) {
    setPlaying(false);
    setScenario(key);
    setConfig({ ...baseline, ...scenarios[key][1] });
    setVersion(v => v + 1);
  }
  function change(key, value) {
    setConfig(old => ({ ...old, [key]: value }));
  }
  const advice = rejected ? "The servers are full. Add a replica or reduce traffic."
    : missed ? config.failure === "database" ? "Cache misses cannot reach the database. Restore it to recover those reads."
      : "Database capacity is exhausted. Connect Redis and raise the hit rate."
    : backlog ? "Reads succeeded, but analytics events are waiting for consumers."
    : "All reads succeeded. Try a traffic spike or disconnect Redis.";
  return <article className="sd-lab" data-tracing={playing && !reduced}>
    <span className="eyebrow">Java Arcade / Architecture</span>
    <h1>System design playground</h1>
    <p>Can your service handle 10,000 product lookups in one second? Pick a scenario and tune the system.</p>
    <div className="sd-presets" role="group" aria-label="Scenarios">
      {Object.entries(scenarios).map(([key, [label]]) =>
        <button type="button" key={key} aria-pressed={scenario === key} onClick={() => choose(key)}>{label}</button>)}
    </div>
    <div className="sd-board">
      <section>
        <h2>Request path</h2>
        <Network key={version} config={config} result={result} />
        <p>Drag nodes or press Enter to rearrange. Switch Redis or Kafka on and off to change the route.</p>
        <div className="sd-results" role="status">
          <div><b>{served}</b>Served</div><div><b>{config.traffic - served}</b>Failed</div>
          <div><b>{latency === null ? "—" : latency + " ms"}</b>Mean latency</div>
          <p>{advice}</p>
        </div>
      </section>
      <section>
        <h2>Capacity and connections</h2>
        {[
          ["traffic", "Lookups", 500, 10000, 500, ""],
          ["replicas", "Spring Boot replicas", 1, 8, 1, ""],
          ["hit", "Cache hit rate", 0, 100, 5, "%"],
          ["delay", "Network delay", 0, 300, 10, " ms"],
        ].map(([key, label, min, max, step, unit]) =>
          <label key={key}>{label} <b>{config[key]}{unit}</b>
            <input type="range" aria-label={label} min={min} max={max} step={step} value={config[key]}
              disabled={key === "hit" && !config.cache} onChange={e => change(key, e.target.valueAsNumber)} />
          </label>)}
        {Object.entries({ cache: "Connect Redis", events: "Send read events to Kafka" }).map(([key, label]) =>
          <label key={key}><input type="checkbox" checked={config[key]} onChange={e => change(key, e.target.checked)} /> {label}</label>)}
        {config.failure !== "none" && <button onClick={() => change("failure", "none")}>Restore failed component</button>}
        <button onClick={() => choose("normal")}>Reset lab</button>
      </section>
    </div>
    <section>
      <h2>Mary’s guide · {scenarios[scenario][0]}</h2>
      <p>{guide[scenario]}</p>
      <audio key={version} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} controls preload="none" aria-label="Play scenario guide" src={"/narration/design/" + scenario + ".mp3"} />
      <details><summary>How the simulation works</summary>
        <p>Each change models a fresh second. The balancer distributes reads across healthy replicas, each handling 1,500. Redis serves hits first. PostgreSQL can serve 1,200 misses. Extra reads fail immediately.</p>
        <p>Each successful read can publish one analytics event. Consumers process 4,000 per second. The queue starts empty. Mean time covers successful reads only, with network delay plus 5 ms for the API, 2 ms if Redis is connected and 30 ms for a database read.</p>
        <p>These are illustrative assumptions. Try seven replicas and a 90% hit rate at peak load. What still needs scaling?</p>
      </details>
    </section>
  </article>;
}
