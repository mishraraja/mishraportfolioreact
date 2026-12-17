import { getProgress, setProgress, recordPractice, progressOwner } from "../learning/progressStore";
import { recordAnswers } from "../learning/storage";
import { gradeQuestion } from "./questions";

export const EMPTY_GATE = { lessons: {}, exams: {} };
export function newAttempt(paper, now = Date.now()) {
  return { startedAt: now, deadline: now + paper.minutes*60000, submittedAt: 0, cursor: 0, responses: {}, flagged: [], visited: [paper.questions[0].id] };
}
export function remainingSeconds(attempt, now = Date.now()) {
  return attempt && !attempt.submittedAt ? Math.max(0,Math.ceil((attempt.deadline-now)/1000)) : 0;
}
export function finishAttempt(paper, uid = progressOwner(), now = Date.now(), expectedStart) {
  if(uid !== progressOwner()) return false;
  const state = getProgress("gate") || EMPTY_GATE;
  const attempt = state.exams[paper.id];
  if(!attempt || attempt.submittedAt || (expectedStart !== undefined && attempt.startedAt !== expectedStart)) return false;
  // Commit the snapshot before recording revision, so a reload cannot resubmit it.
  setProgress("gate", {...state,exams:{...state.exams,[paper.id]:{...attempt,submittedAt:now}}},uid);
  const answers = [];
  for(const q of paper.questions) {
    if(q.mta) continue;
    const result=gradeQuestion(q,attempt.responses[q.id]);
    if(result.status==="skipped") continue;
    const href=q.lesson?`/gate/learn/${q.lesson}`:`/gate/papers/${paper.id}#q${q.number}`;
    answers.push({ id: `gate:${q.id}`, title: `${paper.title} · Q${q.number}`, href, correct: result.status==="correct" });
  }
  if (!answers.length || !recordAnswers(answers, now)) recordPractice(now,uid);
  return true;
}
