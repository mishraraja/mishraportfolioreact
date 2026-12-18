import { paperOf, subjectOf } from "../../gate/examCatalog";
import { scorePaper } from "../../gate/questions";

export const percent = (hits, total) => total ? Math.round(hits / total * 100) + "%" : "—";

export function summarize(reviews = {}) {
  const groups = new Map();
  const totals = { attempts: 0, correct: 0, groups: [] };
  for (const [id, item] of Object.entries(reviews || {})) {
    const [type, topic] = id.split(":");
    const name = type === "mock" ? "Interview · " + topic : type === "skill" ? "Skill check · " + topic
      : type === "code" ? "Java code" : item.href.startsWith("/java/aws") ? "AWS" : item.href.split("/")[1];
    const stats = groups.get(name) || { name, correct: 0, attempts: 0, self: type === "mock" };
    stats.correct += item.attempts - item.wrong;
    stats.attempts += item.attempts;
    if (!stats.self) {
      totals.attempts += item.attempts;
      totals.correct += item.attempts - item.wrong;
    }
    groups.set(name, stats);
  }
  totals.groups = [...groups.values()].sort((a, b) => a.correct / a.attempts - b.correct / b.attempts);
  return totals;
}

export function gateResults(exams) {
  const subjects = new Map();
  const papers = [];
  for (const [id, attempt] of Object.entries(exams || {})) {
    if (!attempt.submittedAt) continue;
    const paper = paperOf(id);
    if (!paper) continue;
    const result = scorePaper(paper, attempt.responses);
    const elapsed = Math.max(0, Math.min(attempt.submittedAt, attempt.deadline) - attempt.startedAt);
    papers.push({ id, title: paper.title, at: attempt.submittedAt, score: result.score, total: result.total,
      minutes: Math.ceil(elapsed / 60000), answered: result.correct + result.incorrect });
    for (const { question, status } of result.rows) {
      if (status === "awarded") continue;
      const key = subjectOf(question, id) || "other";
      const part = subjects.get(key) || { key, correct: 0, incorrect: 0, skipped: 0 };
      part[status]++;
      subjects.set(key, part);
    }
  }
  return { papers: papers.sort((a, b) => b.at - a.at), subjects: [...subjects.values()].sort((a, b) => b.incorrect - a.incorrect) };
}
