import { LESSONS } from "./curriculum";
import { makeMock } from "./questions";
import PAPERS from "./papers.json";
import { solutionFor } from "./solutions";

export const paperOf = id => makeMock(id) || PAPERS.find(p => p.id === id);
export function subjectOf(question, paperId) {
  const lessonId = question.lesson || solutionFor(paperId, question.number)?.lesson;
  return LESSONS.find(lesson => lesson.id === lessonId)?.chapter || question.chapter;
}
