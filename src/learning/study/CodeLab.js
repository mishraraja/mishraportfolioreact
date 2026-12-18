import { useSearchParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { recordAnswer } from "../storage";
import { runJava } from "./javaRunner";

const tasks = [
  { id: "free", title: "Free editor", description: "Use a public class named Main. Read input from System.in and print to System.out.",
    input: "Raja", source: 'import java.util.Scanner;\n\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    System.out.println("Hello, " + in.nextLine());\n  }\n}' },
  { id: "square", title: "Square a number", description: "Return the square of each input. Remember that a negative number has a positive square.",
    tests: [[2, 4], [-5, 25], [0, 0], [11, 121]] },
  { id: "sum", title: "Add the digits", description: "Return the sum of the decimal digits of a non-negative integer. For 245, return 11.",
    tests: [[245, 11], [0, 0], [1001, 2], [9999, 36]] },
  { id: "prime", title: "Detect primes", description: "Return 1 if n is prime, otherwise return 0. Check inputs below 2.",
    tests: [[2, 1], [1, 0], [0, 0], [17, 1], [49, 0], [97, 1]] },
];

function program(task, code) {
  if (!task.tests) return code;
  return "public class Main {\n  static int solve(int n) {\n" + code +
    "\n  }\n  public static void main(String[] args) {\n" +
    task.tests.map(([n]) => "    System.out.println(solve(" + n + "));").join("\n") + "\n  }\n}";
}

export default function CodeLab() {
  const [params] = useSearchParams();
  const [index, setIndex] = useState(() => Math.max(0, tasks.findIndex(item => item.id === params.get("topic"))));
  const task = tasks[index];
  const [drafts, setDrafts] = useState(() => tasks.map(item => item.source || "    return n;"));
  const [input, setInput] = useState(tasks[0].input);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const stop = useRef(null);
  useEffect(() => () => stop.current?.(), []);
  function edit(value) {
    setDrafts(old => old.map((code, i) => i === index ? value : code));
    setResult(null);
  }
  function run() {
    if (busy) return;
    setResult(null);
    setBusy(true);
    try {
      stop.current = runJava(program(task, drafts[index]), task.tests ? "" : input, response => {
        setBusy(false);
        if (task.tests && !response.error) {
          const lines = response.output.trim().split(/\r?\n/);
          const passed = task.tests.length === lines.length && task.tests.every(([, expected], i) => String(expected) === lines[i]);
          response.saved = recordAnswer("code:" + task.id, task.title, "/learning/code?topic=" + task.id, passed);
          response.passed = passed;
        }
        setResult(response);
      });
    } catch {
      setBusy(false);
      setResult({ error: "This browser could not start the Java worker." });
    }
  }
  return <section className="study-card">
    <label>Exercise<select disabled={busy} value={index} onChange={e => { setIndex(Number(e.target.value)); setResult(null); }}>
      {tasks.map((item, i) => <option key={item.id} value={i}>{item.title}</option>)}
    </select></label>
    <p>{task.description}</p>
    <label>{task.tests ? "Body of static int solve(int n)" : "Main.java"}
      <textarea rows={task.tests ? 6 : 10} spellCheck={false} maxLength={16000} disabled={busy} value={drafts[index]}
        style={{fontFamily:"var(--font-mono)",fontSize:".9rem"}} onChange={e => edit(e.target.value)}
        onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); } }} />
    </label>
    {task.tests ? <details><summary>View complete Java and tests</summary><pre>{program(task, drafts[index])}</pre></details>
      : <label>Standard input<textarea rows={2} maxLength={4000} disabled={busy} value={input} onChange={e => { setInput(e.target.value); setResult(null); }} /></label>}
    <div className="study-row">
      <button className="study-primary" disabled={busy} onClick={run}>{task.tests ? "Run tests" : "Run Java"}</button>
      {busy && <button onClick={() => { stop.current(); setBusy(false); setResult({ error: "Stopped." }); }}>Stop</button>}
      <button disabled={busy} onClick={() => { edit(task.source || "    return n;"); setInput(tasks[0].input); }}>Reset editor</button>
    </div>
    <div role="status">{busy && "Loading compiler and running locally…"}
      {result && <>
        {result.passed !== undefined && <strong>{result.passed ? "All tests passed" : "Try again"}</strong>}
        <pre>{(result.error || result.output || "Finished with no output").slice(0, 8000)}</pre>
        {result.passed !== undefined && task.tests.map(([n, expected], i) =>
          <p key={n}>Input {n} · Expected {expected} · Received {result.output.trim().split(/\r?\n/)[i]?.slice(0, 60) ?? "missing"}</p>)}
        {result.saved === false && <p>Could not save this attempt.</p>}
      </>}
    </div>
    <p className="study-note">Runs locally with a subset of the Java libraries. The first run needs an internet connection and a browser with WebAssembly GC. Drafts clear when you leave. <a href="/java-runtime/v1/THIRD-PARTY-NOTICES.md.txt">Runtime notices</a></p>
  </section>;
}
