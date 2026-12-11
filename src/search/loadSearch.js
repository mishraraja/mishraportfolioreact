import { buildSearchIndex } from "./contentSearch";
let pending;
export function loadContentSearch() {
  if (!pending) pending = Promise.all([import("../chat/site-index.json"),import("../java/data/interview/questions.json"),import("./extras.json")]).then(([site,questions,extras])=>buildSearchIndex([
    ...site.default.map(doc=>doc.id.startsWith("java:")?{...doc,href:doc.href+"#"+doc.id.slice(5)}:doc),
    ...questions.default.map(q=>({id:"interview:"+q.id,title:q.title,href:"/java/interview#"+q.id,text:[q.simple,q.answer,q.followUp,q.note,q.example].filter(Boolean).join(" ")})),
    ...extras.default,
  ])).catch(error=>{pending=null;throw error;});
  return pending;
}
