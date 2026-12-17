import { ID, PATH, isObject, requireValue, validateProgress } from "./validation";
import { getProgress, setProgress, recordPractice, progressKey, rawProgress, commitBulkProgress, PROGRESS_KINDS } from "./progressStore";
export { validateProgress } from "./validation";
export const KEYS = { dsa: "rm.dsa.progress.v1", java: "rm.java.progress.v1", reviews: "rm.reviews.v1" };
export const MAX_BACKUP_BYTES = 1024 * 1024;
const DAY = 86400000;
export function readProgress(kind) {
  return getProgress(kind);
}

export function recordAnswer(id, title, href, correct, now = Date.now()) {
  return recordAnswers([{ id, title, href, correct }], now);
}

// A whole paper is a single review update, even when all 65 questions were answered.
export function recordAnswers(answers, now = Date.now()) {
  if (!answers.length) return true;
  const reviews = readProgress("reviews") || {};
  for (const { id, title, href, correct } of answers) {
    if (typeof id !== "string" || !ID.test(id) || ["constructor", "prototype", "__proto__"].includes(id) ||
        typeof href !== "string" || !PATH.test(href) || typeof title !== "string") return false;
    const old = reviews[id] || { attempts: 0, wrong: 0, streak: 0, lastAt: 0, dueAt: 0, lastWrongAt: 0 };
    // Repeated answers in one session do not lengthen the review interval.
    const streak = correct ? Math.max(1, old.streak + (now >= old.dueAt ? 1 : 0)) : 0;
    const interval = [1, 3, 7, 14, 30][Math.min(Math.max(streak - 1, 0), 4)];
    reviews[id] = { title: title.slice(0, 240), href, attempts: old.attempts + 1, wrong: old.wrong + (correct ? 0 : 1), streak, lastAt: now, lastWrongAt: correct ? old.lastWrongAt : now, dueAt: correct && now < old.dueAt ? old.dueAt : now + (correct ? interval : 1) * DAY };
  }
  try { setProgress("reviews", reviews); recordPractice(now); return true; }
  catch { return false; }
}

export function recommendations(reviews, now = Date.now()) {
  return Object.entries(reviews || {}).map(([id, r]) => ({ id, ...r,
    reason: r.streak === 0 ? "Review after an incorrect answer" : r.dueAt <= now ? "Scheduled review is due" : "Next scheduled review",
    priority: r.streak === 0 ? 0 : r.dueAt <= now ? 1 : 2,
  })).sort((a, b) => a.priority - b.priority || a.dueAt - b.dueAt);
}

export function createBackup() {
  const data = {};
  for (const kind of PROGRESS_KINDS) {
    const raw = rawProgress(progressKey(kind));
    // Do not silently drop damaged data from a backup.
    const parsed = raw === null ? null : JSON.parse(raw);
    data[kind] = validateProgress(kind, kind === "guide" && Array.isArray(parsed) ? { reviewed: parsed } : parsed);
  }
  return { format: "raja-learning-backup", version: 2, exportedAt: new Date().toISOString(), data };
}

export function parseBackup(raw) {
  requireValue(typeof raw === "string" && new Blob([raw]).size <= MAX_BACKUP_BYTES, "Backup must be smaller than 1 MB.");
  let backup;
  try { backup = JSON.parse(raw); } catch { throw new Error("This file is not valid JSON."); }
  requireValue(backup?.format === "raja-learning-backup" && [1, 2].includes(backup.version) && isObject(backup.data), "This is not a supported learning backup.");
  const kinds = backup.version === 1 ? Object.keys(KEYS) : PROGRESS_KINDS;
  // Earlier v2 backups predate GATE. Preserve that format and initialize its
  // absent section explicitly rather than rejecting a valid existing backup.
  const present = kinds.filter(k => !(backup.version === 2 && k === "gate" && !(k in backup.data)));
  requireValue(Object.keys(backup.data).length === present.length && present.every(k => Object.prototype.hasOwnProperty.call(backup.data, k)));
  return { ...backup, data: Object.fromEntries(kinds.map(kind => [kind, validateProgress(kind, backup.data[kind] ?? null)])) };
}

export function restoreBackup(backup) {
  const checked = parseBackup(JSON.stringify(backup));
  const previous = Object.fromEntries(Object.keys(checked.data).map(kind => [kind, localStorage.getItem(progressKey(kind))]));
  const written = [];
  try {
    for (const kind of Object.keys(checked.data)) {
      const key = progressKey(kind);
      if (checked.data[kind] === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(checked.data[kind]));
      written.push(kind);
    }
  } catch {
    for (const kind of written.reverse()) {
      try { if (previous[kind] === null) localStorage.removeItem(progressKey(kind)); else localStorage.setItem(progressKey(kind), previous[kind]); } catch { /* Storage can be revoked by the browser. */ }
    }
    throw new Error("Could not save the backup. Check browser storage permissions and available space.");
  }
  commitBulkProgress(written.map(kind => progressKey(kind)));
}
