import { getProgress, useLearningRevision } from "./progressStore";
import { activityStats } from "./activity";

export function progressSummary() {
  const dsa = getProgress("dsa"), java = getProgress("java"), activity = getProgress("activity");
  return {
    ...activityStats(activity),
    mastered: Object.values(dsa?.problems || {}).filter(r => r.mastered).length,
    concepts: Object.values(java?.concepts || {}).filter(Boolean).length,
    labs: Object.values(java?.labs || {}).filter(r => r.done).length,
    resume: activity?.recent?.[0] || null,
  };
}
export function AccountProgress() {
  useLearningRevision();
  const stats = progressSummary();
  return <div className="account-progress"><dl className="account-details"><div><dt>Current streak</dt><dd>{stats.current} {stats.current === 1 ? "day" : "days"}</dd></div><div><dt>DSA problems mastered</dt><dd>{stats.mastered}</dd></div><div><dt>Java concepts understood</dt><dd>{stats.concepts}</dd></div></dl><a className="account-progress__link" href="/learning">View learning progress →</a></div>;
}
export function LearningReturn() {
  useLearningRevision();
  const { resume } = progressSummary();
  if (!resume) return null;
  return <aside className="arrival__return" aria-label="Resume learning"><a href={resume.href}><span>Continue learning</span><strong>{resume.title}</strong><span aria-hidden="true">↗</span></a><a href="/learning">View progress</a></aside>;
}
