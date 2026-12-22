import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getProgress } from "../progressStore";
import { loadEntries } from "../../chat/loadEntries";
import { Choices } from "./StudyUI";
import { explain, modelStatus, passages, selectTopic } from "./tutorEngine";
import topics from "./topics.json";

const languages = [["en", "English"], ["hi", "हिन्दी"], ["mix", "Hinglish"]];

export default function Tutor() {
  const [params, setParams] = useSearchParams();
  const topic = selectTopic(params.get("topic"), getProgress("activity")?.recent?.[0]?.href);
  const [lang, setLang] = useState("en");
  return <>
    <Choices label="Lesson topic" value={topic.id} options={topics.map(t => [t.id, t.title])}
      onChange={id => setParams({ topic: id })} />
    <div className="study-grid">
      <section className="study-card">
        <h2>{topic.title}</h2>
        <Choices label="Narration language" value={lang} options={languages} onChange={setLang} />
        <p lang={lang === "en" ? "en" : "hi"}>{topic[lang]}</p>
        <audio key={topic.id + lang} aria-label="Listen to the lesson" controls preload="none"
          src={"/narration/tutor/" + topic.id + "-" + lang + ".mp3"} />
        <h3>Worked example</h3><p>{topic.example}</p>
        <div className="study-row">
          <Link to={topic.href}>Open related lesson</Link>
          <Link to={"/learning/assessment?topic=" + topic.id}>Check your understanding</Link>
        </div>
      </section>
      <Ask key={topic.id} topic={topic} />
    </div>
  </>;
}

function Ask({ topic }) {
  const [status, setStatus] = useState("unavailable");
  const [ai, setAI] = useState(false);
  const [entries, setEntries] = useState(null);
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef(null);
  useEffect(() => {
    let mounted = true;
    modelStatus().then(value => { if (mounted) setStatus(value); });
    loadEntries().then(items => { if (mounted) setEntries(items); }).catch(() => { if (mounted) setEntries([]); });
    return () => { mounted = false; pending.current?.abort(); };
  }, []);
  async function ask(event) {
    event.preventDefault();
    if (!entries || !question.trim() || busy) return;
    const sources = passages(question, entries, topic);
    const answer = { sources, text: "", message: "" };
    if (ai && status !== "unavailable") {
      const controller = new AbortController();
      pending.current = controller;
      setBusy(true);
      try {
        answer.text = await explain(question, topic, sources, controller.signal);
        setStatus("available");
      } catch {
        answer.message = "The model could not answer. You can still read the related notes.";
      } finally {
        pending.current = null;
        setBusy(false);
      }
    }
    if (!answer.text && !sources.length) answer.message = "No matching lesson notes are available. Try a different topic.";
    setResponse(answer);
  }
  return <section className="study-card">
    <h2>Ask about a concept</h2>
    <p>Questions stay on this device. Keep private information out of your question.</p>
    <form onSubmit={ask}>
      <label>Your question<textarea rows={3} required maxLength={500} value={question} disabled={busy}
        onChange={e => { setQuestion(e.target.value); setResponse(null); }} /></label>
      {status !== "unavailable" ? <label><input type="checkbox" checked={ai} disabled={busy} onChange={e => setAI(e.target.checked)} />
        Use on-device AI in English {status !== "available" && "(may download a large browser model)"}</label>
        : <p className="study-note">On-device AI is unavailable in this browser. Search the course notes instead.</p>}
      <div className="study-row">
        <button className="study-primary" disabled={!entries || !question.trim() || busy}>{ai ? "Ask AI" : "Find lesson notes"}</button>
        {busy && <button type="button" onClick={() => pending.current?.abort()}>Cancel</button>}
      </div>
    </form>
    <div role="status">
      {busy ? "Preparing the model and reading the lesson…" : response && <>
        {response.message && <p>{response.message}</p>}
        {response.text && <><h3>AI explanation</h3><p>{response.text}</p><small>Check the answer against your lesson.</small></>}
        {response.sources.map((item, i) => <details key={item.href + i} open={i === 0}>
          <summary>{item.title}</summary><p>{item.text}</p><Link to={item.href}>Read the source</Link>
        </details>)}
      </>}
    </div>
  </section>;
}
