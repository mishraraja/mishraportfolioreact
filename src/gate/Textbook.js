import { Derivation, NumberLab } from "./Derivation";
import { useContent, unpackLesson } from "./content";

export default function Textbook({ lesson }) {
  const content=useContent(`book/${lesson.chapter}`);
  const row=content.rows?.find(r=>r[0]===lesson.id);
  if(!row)return <section className="gate-panel" aria-label="Extended textbook"><h2>Continue into the textbook</h2>{content.error?<><p role="alert">The extended chapter could not be loaded. Your foundation notes above are still available.</p><button onClick={content.retry}>Retry textbook chapter</button></>:<p>Loading the extended chapter…</p>}</section>;
  const book=unpackLesson(row);
  return <section className="gate-textbook" aria-label="Extended textbook">
    <div className="gate-section-heading"><div><span className="eyebrow">Develop the subject</span><h2>From foundations to application</h2></div><button onClick={()=>window.print()}>Print lesson</button></div>
    <p><strong>Before you begin:</strong> {book.prerequisites}.</p>
    <nav className="gate-textbook-toc" aria-label="In this lesson">{book.sections.map(([title],i)=><a key={title} href={`#textbook-${i}`}>{title}</a>)}<a href="#textbook-worked">A second worked example</a><a href="#textbook-exercises">Exercises with solutions</a><a href="#textbook-formulas">Recall sheet</a></nav>
    {book.sections.map(([title,body],i)=><section key={title} id={`textbook-${i}`}><h3>{title}</h3><p>{body}</p></section>)}
    <NumberLab key={lesson.id} id={lesson.id}/>
    <section className="gate-worked" id="textbook-worked"><span className="eyebrow">Work through the derivation</span><h3>{book.example.question}</h3><Derivation key={lesson.id} steps={book.example.steps}/></section>
    <section id="textbook-exercises"><h3>Exercises with solutions</h3><p>Attempt each question on paper before opening its solution.</p>{book.exercises.map(([question,answer],i)=><details className="gate-exercise" key={question}><summary>{i+1}. {question}</summary><p>{answer}</p></details>)}</section>
    <section className="gate-recall" id="textbook-formulas"><h3>Your recall sheet</h3><ul>{book.formulas.map(f=><li key={f}>{f}</li>)}</ul><p>Explain when each statement applies, then reproduce both worked examples without looking. Use the linked official questions below to test transfer to unfamiliar wording.</p></section>
  </section>;
}
