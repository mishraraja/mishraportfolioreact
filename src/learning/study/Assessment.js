import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { recordAnswer } from "../storage";
import { Choices } from "./StudyUI";
import topics from "./topics.json";
import { checks } from "./bank";

export default function Assessment() {
  const [params, setParams] = useSearchParams();
  const topic = topics.find(t => t.id === params.get("topic")) || topics[0];
  return <section className="study-card">
    <Choices label="Skill check topic" options={topics.map(t => [t.id, t.title])} value={topic.id}
      onChange={id => setParams({ topic: id })} />
    <Round key={topic.id} topic={topic} />
  </section>;
}

function Round({ topic }) {
  const [answers, setAnswers] = useState([]);
  const [step, setStep] = useState(0);
  const [failed, setFailed] = useState(false);
  const items = checks[topic.id];
  const score = answers.filter((v, i) => items[i][2] === v).length;
  if (step === items.length) return <>
    <h2>Score · {score} / {items.length}</h2>
    <p>{score === items.length ? "You answered every question correctly." : "Review the explanations before trying again."}</p>
    <div className="study-row">
      <button onClick={() => { setAnswers([]); setStep(0); setFailed(false); }}>Try again</button>
      <Link to={"/learning/tutor?topic=" + topic.id}>Review the lesson</Link>
      <Link to="/learning/analytics">View analytics</Link>
    </div>
  </>;
  const [title, options, correct, why] = items[step];
  const answered = answers.length > step;
  function choose(index) {
    if (answered) return;
    const saved = recordAnswer("skill:" + topic.id + ":" + step, title, "/learning/assessment?topic=" + topic.id, index === correct);
    if (!saved) setFailed(true);
    setAnswers([...answers, index]);
  }
  return <>
    <p>Question {step + 1} of {items.length}</p>
    <h2>{title}</h2>
    <div className="study-row">{options.map((value, index) => <button key={value}
      disabled={answered} aria-pressed={answers[step] === index} onClick={() => choose(index)}>{value}</button>)}</div>
    <div role="status">{answered && <>
      <p><strong>{answers[step] === correct ? "Correct." : "Correct answer · " + options[correct] + "."}</strong> {why}</p>
      {failed && <p>Could not save one or more answers.</p>}
    </>}</div>
    {answered && <button className="study-primary" onClick={() => setStep(step + 1)}>{step === items.length - 1 ? "See score" : "Next question"}</button>}
  </>;
}
