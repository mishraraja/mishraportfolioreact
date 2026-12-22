import { useState } from "react";
import { Link } from "react-router-dom";
import { progressOwner, getProgress } from "../progressStore";
import { buildPlan, tracks } from "./plan";
import { Choices } from "./StudyUI";

const durations = [[15, "15 min"], [30, "30 min"], [60, "60 min"]];

export default function Plan() {
  const key = "rm.plan.v1:" + JSON.stringify(progressOwner());
  const [preferences, update] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (tracks.some(([id]) => id === saved?.track) && durations.some(([id]) => id === saved?.minutes)) return saved;
    } catch { /* Private browsing can disable storage. */ }
    return { track: "backend", minutes: 30 };
  });
  function set(change) {
    const next = { ...preferences, ...change };
    update(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Keep the in-memory plan. */ }
  }
  const { track, minutes } = preferences;
  const { tasks, planned, done, steps } = buildPlan(track, minutes, {
    reviews: getProgress("reviews"), java: getProgress("java"), dsa: getProgress("dsa"), gate: getProgress("gate"),
  });
  return <section className="study-card" aria-labelledby="plan-title">
    <h2 id="plan-title">Today’s study plan</h2>
    <p>Choose a goal and a time budget. Due reviews come first. Times are estimates.</p>
    <Choices label="Learning goal" options={tracks} value={track} onChange={track => set({ track })} />
    <Choices label="Time available" options={durations} value={minutes} onChange={minutes => set({ minutes })} />
    <p>{done} of {steps.length} milestones complete · {planned} minutes planned</p>
    <progress aria-label="Roadmap progress" value={done} max={steps.length} />
    {tasks.length ? <ol className="learning-list">{tasks.map(item =>
      <li key={item.href}><Link to={item.href}>{item.title}</Link><span>{item.reason || "Next milestone"} · {item.duration} min</span></li>)}</ol>
      : <p>You’re caught up. <Link to="/learning/assessment">Take a skill check</Link></p>}
    <details><summary>Full roadmap</summary>
      <ol>{steps.map(step => <li key={step.href}><Link to={step.href}>{step.title}</Link>{step.done && " · Complete"}</li>)}</ol>
    </details>
  </section>;
}
