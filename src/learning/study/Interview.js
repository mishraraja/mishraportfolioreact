import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { recordAnswers } from "../storage";
import { interviews } from "./bank";
import { Choices } from "./StudyUI";

const roles = [["java", "Java"], ["spring", "Spring Boot"], ["design", "System design"]];

export default function Interview() {
  const [params, setParams] = useSearchParams();
  const role = roles.find(([id]) => id === params.get("topic"))?.[0] || "java";
  const [active, setActive] = useState(false);
  return <section className="study-card">
    {active ? <Session role={role} key={role} end={() => setActive(false)} /> : <>
      <h2>Choose your round</h2>
      <Choices label="Interview track" options={roles} value={role} onChange={topic => setParams({ topic })} />
      <p>Three prompts, six minutes. Explain your decisions and trade-offs. Your draft stays in this tab until you leave the interview. Only your self-scores are saved.</p>
      <div className="study-row"><button className="study-primary" onClick={() => setActive(true)}>Start interview</button></div>
    </>}
  </section>;
}

function Session({ role, end }) {
  const items = interviews[role];
  const [deadline] = useState(() => Date.now() + 360000);
  const [seconds, setSeconds] = useState(360);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [scores, setScores] = useState({});
  const [saved, setSaved] = useState(null);
  const reviewing = seconds === 0;
  useEffect(() => {
    if (reviewing) return undefined;
    const tick = () => setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    const timer = setInterval(tick, 500);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", tick); };
  }, [deadline, reviewing]);
  if (!reviewing) return <>
    <p role="timer">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")} remaining · Question {step + 1} of {items.length}</p>
    <h2>{items[step][0]}</h2>
    <label>Your answer<textarea rows={6} maxLength={3000} value={answers[step] || ""}
      onChange={e => setAnswers({ ...answers, [step]: e.target.value })} /></label>
    <div className="study-row">
      <button disabled={!step} onClick={() => setStep(step - 1)}>Previous</button>
      {step < items.length - 1 ? <button className="study-primary" onClick={() => setStep(step + 1)}>Next prompt</button>
        : <button className="study-primary" onClick={() => setSeconds(0)}>Finish and review</button>}
    </div>
  </>;
  const hits = items.map((_, i) => Boolean(scores[i + "-0"] && scores[i + "-1"]));
  function save() {
    setSaved(recordAnswers(items.map(([title], i) => ({
      title, id: "mock:" + role + ":" + i, href: "/learning/interview?topic=" + role, correct: hits[i],
    }))));
  }
  return <>
    <h2>Review your answers</h2>
    <p>Tick each point your answer covered. Both points are needed for a complete response.</p>
    {items.map(([title, ...criteria], i) => <div key={title}>
      <h3>{title}</h3><pre>{answers[i]?.trim() || "No answer"}</pre>
      {criteria.map((text, j) => {
        const id = i + "-" + j;
        return <label className="study-row" key={id}>
          <input type="checkbox" disabled={saved === true || !answers[i]?.trim()} checked={Boolean(scores[id])}
            onChange={e => setScores({ ...scores, [id]: e.target.checked })} />{text}
        </label>;
      })}
    </div>)}
    <p role="status">Complete responses · {hits.filter(Boolean).length} / {items.length}
      {saved === true ? " · Self-score saved" : saved === false ? " · Could not save" : ""}</p>
    <div className="study-row">
      {!saved && <button className="study-primary" onClick={save}>Save self-score</button>}
      <button onClick={end}>New round</button><Link to="/learning/analytics">View analytics</Link>
    </div>
  </>;
}
