import { Link } from "react-router-dom";
import { CHAPTERS } from "../../gate/curriculum";
import { getProgress } from "../progressStore";
import { recommendations } from "../storage";
import { Metrics } from "./StudyUI";
import { gateResults, percent, summarize } from "./analysis";

export default function Analytics() {
  const reviews = getProgress("reviews");
  const { attempts, correct, groups } = summarize(reviews);
  const schedule = recommendations(reviews);
  const { subjects, papers } = gateResults(getProgress("gate")?.exams);
  return <>
    <Metrics values={[["Graded answers", attempts], ["Correct", correct], ["Accuracy", percent(correct, attempts)],
      ["Ready to review", schedule.filter(item => item.priority < 2).length]]} />
    <div className="study-grid">
      <section className="study-card">
        <h2>Accuracy by topic</h2>
        <p>Lower scores appear first. Interview results use your own assessment and are excluded from overall accuracy.</p>
        {!groups.length && <p><Link to="/learning/assessment">Take a skill check</Link> to get your first score.</p>}
        {groups.map(row => <div key={row.name}><p>{row.name.toUpperCase()} · {row.correct} / {row.attempts} · {percent(row.correct, row.attempts)}</p>
          <progress aria-label={row.name} value={row.correct} max={row.attempts || 1} /></div>)}
      </section>
      <section className="study-card">
        <h2>Revision queue</h2>
        {!schedule.length && <p>Complete a graded task to schedule revision.</p>}
        <ul className="learning-list">{schedule.slice(0, 8).map(row => <li key={row.id}>
          <Link to={row.href}>{row.title}</Link>
          <span>{row.priority < 2 ? row.reason : new Date(row.dueAt).toLocaleDateString("en-IN")} · {row.wrong} missed out of {row.attempts}</span>
        </li>)}</ul>
      </section>
    </div>
    <section className="study-card">
      <h2>GATE CS exam results</h2>
      <p>Latest submitted attempt for each paper. Accuracy counts attempted questions and excludes marks awarded to everyone.</p>
      {!papers.length && <p><Link to="/gate/mocks">Start a timed mock</Link> to see marks, speed and subject accuracy.</p>}
      {papers.map(p => <p key={p.id}><Link to={"/gate/test/" + p.id}>{p.title}</Link> · {p.score} / {p.total} marks · {p.minutes} min · {p.answered} attempted</p>)}
      {subjects.length > 0 && <h3>Subjects with the most mistakes</h3>}
      {subjects.map(row => <p key={row.key}><strong>{CHAPTERS.find(c => c.id === row.key)?.title || row.key}</strong>
        {" · "}{percent(row.correct, row.correct + row.incorrect)} correct · {row.incorrect} wrong · {row.skipped} skipped</p>)}
    </section>
  </>;
}
