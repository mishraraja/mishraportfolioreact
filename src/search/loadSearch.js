import { loadEntries } from "../chat/loadEntries";
import { buildSearchIndex } from "./contentSearch";
let pending;
export function loadContentSearch() {
  if (!pending) pending = Promise.all([loadEntries(),import("../java/data/interview/questions.json"),import("./extras.json"),import("../gate/curriculum")]).then(([site,questions,extras,gate])=>buildSearchIndex([
    ...site.map(doc=>doc.id.startsWith("java:")?{...doc,href:doc.href+"#"+doc.id.slice(5)}:doc),
    ...questions.default.map(q=>({id:"interview:"+q.id,title:q.title,href:"/java/interview#"+q.id,text:[q.simple,q.answer,q.followUp,q.note,q.example].filter(Boolean).join(" ")})),
    ...gate.LESSONS.map(lesson => ({
      id: "gate:" + lesson.id,
      title: "GATE CS: " + lesson.title,
      href: "/gate/learn/" + lesson.id,
      text: [...lesson.concepts, ...lesson.method, lesson.example.question, ...lesson.example.steps,
        ...lesson.pitfalls, lesson.check.prompt, lesson.check.answer].filter(Boolean).join(" "),
    })),
    ...extras.default,
  ])).catch(error=>{pending=null;throw error;});
  return pending;
}
