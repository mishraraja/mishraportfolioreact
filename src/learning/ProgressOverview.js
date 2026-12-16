import { useState } from "react";
import { Link } from "react-router-dom";
import { CONCEPTS } from "../java/data";
import interview from "../java/data/interview/catalog.json";
import { PROBLEMS } from "../dsa/data";
import { LESSONS as GUIDE } from "../java-guide/content";
import { LESSONS as SIMULATOR } from "../java/simulator/lessons";
import { LESSONS as GATE } from "../gate/curriculum";
import { activityStats, previousDay } from "./activity";
import { getProgress, PROGRESS_KINDS, progressOwner, retryProgressSync, syncState, useLearningRevision } from "./progressStore";
import { importPreviousProgress } from "./importPrevious";

const titleOf = slug => slug.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
export function nextSteps(dsa, java, simulator, reviews, guide) {
  const items = [];
  for (const problem of PROBLEMS) if (dsa?.problems?.[problem.slug]?.seen && !dsa.problems[problem.slug].mastered) items.push({ href: "/dsa/" + problem.slug, title: problem.title, detail: "Finish this DSA problem" });
  for (const chapter of SIMULATOR) if (simulator?.[chapter.id] && !(reviews?.["java-simulator:" + chapter.id]?.streak > 0)) items.push({ href: "/java/simulator?chapter=" + chapter.id, title: chapter.title, detail: "Continue the walkthrough and understanding check" });
  for (const [id, lab] of Object.entries(java?.labs || {})) if (!lab.done && lab.missions.length) items.push({ href: "/java/lab/" + id, title: titleOf(id), detail: `${lab.missions.length} lab goals completed — keep going` });
  const concept = CONCEPTS.find(c => !java?.concepts?.[c.id]);
  const question = interview.questions.find(q => !java?.concepts?.[q.id]);
  if (question) items.push({ href: "/java/interview#" + question.id, title: question.title, detail: "Next interview question" });
  if (concept) items.push({ href: "/java/" + concept.world + "#" + concept.id, title: concept.title, detail: "Next Java concept" });
  const lesson = GUIDE.find(item => !guide?.reviewed?.includes(item.id));
  if (lesson) items.push({ href: "/java/guide#" + lesson.id, title: lesson.title, detail: "Next guide lesson" });
  if (!items.some(item => item.href.startsWith("/dsa/"))) {
    const problem = PROBLEMS.find(item => !dsa?.problems?.[item.slug]?.mastered);
    if (problem) items.push({ href: "/dsa/" + problem.slug, title: problem.title, detail: "Next DSA problem" });
  }
  return items;
}
function TaskList({ items }) { return <ul className="learning-list">{items.map(item => <li key={item.href}><Link to={item.href}>{item.title}</Link><span>{item.detail}</span></li>)}</ul>; }
function Track({ label, done, total }) {
  return <div className="learning-track"><div><span>{label}</span><strong>{done} / {total}</strong></div><progress aria-label={label} value={done} max={total} /></div>;
}
export default function ProgressOverview() {
  useLearningRevision();
  const [importError, setImportError] = useState("");
  const dsa = getProgress("dsa"), java = getProgress("java"), reviews = getProgress("reviews"), guide = getProgress("guide"), simulator = getProgress("simulator"), activity = getProgress("activity");
  const stats = activityStats(activity), status = syncState(), uid = progressOwner();
  const pending = nextSteps(dsa, java, simulator, reviews, guide);
  const gate = getProgress("gate");
  const nextGate = GATE.find(item => !gate?.lessons?.[item.id]);
  if (nextGate) pending.unshift({ href: "/gate/learn/" + nextGate.id, title: nextGate.title, detail: "Next GATE CS lesson" });
  const active = new Set(activity?.days || []);
  const dates = []; let cursor = stats.today;
  for (let i = 0; i < 84; i++) { dates.unshift(cursor); cursor = previousDay(cursor); }
  const guest = uid ? Object.fromEntries(PROGRESS_KINDS.map(kind => [kind, getProgress(kind, null)])) : null;
  const hasPrevious = guest && [guest.dsa?.xp, Object.keys(guest.dsa?.problems || {}).length, guest.java?.xp, guest.java?.last, guest.guide?.reviewed?.length, Object.keys(guest.reviews || {}).length, Object.keys(guest.simulator || {}).length, guest.activity?.recent?.length, Object.values(guest.gate?.lessons || {}).some(Boolean), Object.keys(guest.gate?.exams || {}).length].some(Boolean);
  function importPrevious() {
    try { importPreviousProgress(); setImportError(""); }
    catch (error) { setImportError(error.message); }
  }
  const statusText = { loading: "Loading your progress…", saving: "Saving changes…", saved: "All changes saved", offline: "Offline — changes will save when you reconnect", error: "Progress could not sync. Your changes are waiting to be saved." };
  return <>
    <section className="learning-card learning-overview" aria-labelledby="progress-title">
      <div className="learning-overview__heading"><h2 id="progress-title">Your progress</h2>{uid && <div className="learning-sync" role="status">{statusText[status.state]}{["error", "offline"].includes(status.state) && <button onClick={retryProgressSync}>Retry saving</button>}</div>}</div>
      <dl className="learning-stats"><div><dt>Current streak</dt><dd>{stats.current}<span> {stats.current === 1 ? "day" : "days"}</span></dd></div><div><dt>Best streak</dt><dd>{stats.longest}<span> {stats.longest === 1 ? "day" : "days"}</span></dd></div><div><dt>Active days</dt><dd>{stats.activeDays}</dd></div></dl>
      <p>{stats.todayDone ? "Today’s practice is complete. Keep going whenever you’re ready." : "Complete a lesson, finish a lab goal, or answer a practice question to count today."}</p>
      <div className="learning-calendar"><div><span>Last 12 weeks</span><span>{activity?.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone}</span></div><ol aria-label="Practice activity over the last 12 weeks">{dates.map(day => <li key={day} data-active={active.has(day)} title={day + (active.has(day) ? ": Practised" : ": No practice")} aria-label={day + (active.has(day) ? ": Practised" : ": No practice")} />)}</ol><small>One active day counts once, however many activities you complete.</small></div>
      <div className="learning-tracks"><Track label="DSA problems mastered" done={PROBLEMS.filter(p => dsa?.problems?.[p.slug]?.mastered).length} total={PROBLEMS.length} /><Track label="Java concepts understood" done={CONCEPTS.filter(c => java?.concepts?.[c.id]).length} total={CONCEPTS.length} /><Track label="Interview questions understood" done={interview.questions.filter(q => java?.concepts?.[q.id]).length} total={interview.questions.length} /><Track label="Simulator chapters checked" done={SIMULATOR.filter(s => reviews?.["java-simulator:" + s.id]?.streak > 0).length} total={SIMULATOR.length} /><Track label="Guide lessons reviewed" done={GUIDE.filter(g => guide?.reviewed?.includes(g.id)).length} total={GUIDE.length} /></div>
      <div className="learning-tracks"><Track label="GATE CS lessons understood" done={GATE.filter(l => gate?.lessons?.[l.id]).length} total={GATE.length} /></div>
      {hasPrevious && <details className="learning-import"><summary>Add previous progress</summary><p>DSA: {guest.dsa?.xp || 0} XP · Java: {guest.java?.xp || 0} XP · Guide: {guest.guide?.reviewed?.length || 0} lessons · GATE: {Object.values(guest.gate?.lessons || {}).filter(Boolean).length} lessons</p><button onClick={importPrevious}>Add to my progress</button></details>}
      {importError && <p role="status">{importError}</p>}
    </section>
    <section className="learning-card" aria-labelledby="continue-title"><h2 id="continue-title">Continue where you left off</h2>{activity?.recent?.[0] ? <Link className="learning-resume" to={activity.recent[0].href}><span>Last opened</span><strong>{activity.recent[0].title}</strong><span>Continue →</span></Link> : <p>Choose a topic below to start your learning path.</p>}<h3>Next steps</h3>{pending.length ? <><TaskList items={pending.slice(0, 8)} />{pending.length > 8 && <details><summary>More unfinished work ({pending.length - 8})</summary><TaskList items={pending.slice(8)} /></details>}</> : <p>You’ve completed every item in this learning path. Revisit a topic or practise a review question.</p>}{activity?.recent?.length > 1 && <details><summary>Recently opened</summary><ul className="learning-list">{activity.recent.slice(1, 6).map(item => <li key={item.href}><Link to={item.href}>{item.title}</Link></li>)}</ul></details>}</section>
  </>;
}
