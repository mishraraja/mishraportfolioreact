import { useCallback, useMemo, useSyncExternalStore } from "react";
import { isLearningPath, validateProgress } from "./validation";

export const PROGRESS_KEYS = { dsa: "rm.dsa.progress.v1", java: "rm.java.progress.v1", reviews: "rm.reviews.v1", guide: "rm.java-project-guide.reviewed.v1", simulator: "rm.simulator.v2", activity: "rm.activity.v2", gate: "rm.gate.v1" };
export const PROGRESS_KINDS = Object.keys(PROGRESS_KEYS);
let owner = null;
let revision = 0;
const listeners = new Set();
const transient = new Map();
let sync = { state: "guest", updatedAt: null };
let retry = () => {};
export const progressOwner = () => owner;
export const progressKey = (kind, uid = owner) => uid ? `rm.learning.v2:${encodeURIComponent(uid)}:${kind}` : PROGRESS_KEYS[kind];
const baseKey = (kind, uid) => progressKey(kind, uid) + ":base";
export const rawProgress = key => transient.has(key) ? transient.get(key) : localStorage.getItem(key);
// Bulk writes bypass persist(). Only discard the in-memory copy after the
// entire restore/import succeeds, so a failed write remains recoverable.
export function commitBulkProgress(keys) {
  keys.forEach(key => transient.delete(key));
  notifyProgressChange();
}
export function notifyProgressChange() { revision++; listeners.forEach(fn => fn()); }
export function subscribeProgress(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export const progressRevision = () => revision;
export function useLearningRevision() { return useSyncExternalStore(subscribeProgress, progressRevision, () => 0); }
function parse(kind, value) {
  if (value === null) return null;
  const data = JSON.parse(value);
  return validateProgress(kind, kind === "guide" && Array.isArray(data) ? { reviewed: data } : data);
}
export function getProgress(kind, uid = owner) {
  try { return parse(kind, rawProgress(progressKey(kind, uid))); } catch { return null; }
}
// Subscribe to one stored value. Checkpoint updates must not invalidate
// unrelated activity summaries and review lists.
export function useProgressValue(kind) {
  const read = useCallback(() => {
    try { return rawProgress(progressKey(kind)); } catch { return null; }
  }, [kind]);
  const raw = useSyncExternalStore(subscribeProgress, read, () => null);
  return useMemo(() => {
    try { return parse(kind, raw); } catch { return null; }
  }, [kind, raw]);
}
export function getBaseline(kind, uid = owner) {
  try { return parse(kind, rawProgress(baseKey(kind, uid))); } catch { return null; }
}
function persist(key, value) {
  if (value === null) localStorage.removeItem(key);
  else localStorage.setItem(key, JSON.stringify(value));
  transient.delete(key);
}
export function setProgress(kind, value, uid = owner) {
  const next = validateProgress(kind, value);
  persist(progressKey(kind, uid), next);
  notifyProgressChange();
  return next;
}
export function setProgressOwner(uid) {
  if (uid === owner) return;
  owner = uid;
  sync = { state: uid ? "loading" : "guest", updatedAt: null };
  notifyProgressChange();
}
export function useProgressState(kind, empty) {
  const version = useLearningRevision();
  const uid = owner;
  // Validate once per store change, including cross-tab updates.
  const state = useMemo(() => {
    if (version !== progressRevision()) return empty;
    return getProgress(kind, uid) || empty;
  }, [kind, uid, empty, version]);
  const update = useCallback(action => {
    // A delayed callback from an old account must never write to the new one.
    if (owner !== uid) return;
    const previous = getProgress(kind, uid) || empty;
    const next = typeof action === "function" ? action(previous) : action;
    if (JSON.stringify(next) === JSON.stringify(previous)) return;
    try { setProgress(kind, next, uid); }
    catch {
      transient.set(progressKey(kind, uid), JSON.stringify(validateProgress(kind, next)));
      sync = { state: "error", updatedAt: sync.updatedAt };
      notifyProgressChange();
    }
  }, [kind, empty, uid]);
  return [state, update, uid];
}
export function setSyncState(state, updatedAt = sync.updatedAt) {
  if (sync.state === state && sync.updatedAt === updatedAt) return;
  sync = { state, updatedAt }; notifyProgressChange();
}
export const syncState = () => sync;
export function setSyncRetry(fn) { retry = fn; }
export const retryProgressSync = () => retry();
export function cacheCloudProgress(kind, value, baseline, uid) {
  if (uid !== owner) return;
  for (const [key, data] of [[progressKey(kind, uid), value], [baseKey(kind, uid), baseline]]) {
    try { persist(key, data); } catch { transient.set(key, JSON.stringify(data)); }
  }
  notifyProgressChange();
}

export function defaultActivity() { return { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", days: [], recent: [] }; }
export function activityDay(now = Date.now(), timeZone = "UTC") {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(now));
  return ["year", "month", "day"].map(type => parts.find(p => p.type === type).value).join("-");
}
export function recordPractice(now = Date.now(), uid = owner) {
  if (uid !== owner) return;
  const activity = getProgress("activity") || defaultActivity();
  const today = activityDay(now, activity.timeZone);
  if (activity.days.includes(today)) return;
  try { setProgress("activity", { ...activity, days: [...activity.days, today].sort().slice(-3660) }); } catch { /* Other progress can still be saved. */ }
}
export function rememberLearning(href, title, now = Date.now()) {
  if (!isLearningPath(href)) return;
  const activity = getProgress("activity") || defaultActivity();
  if (activity.recent[0]?.href === href) return;
  try { setProgress("activity", { ...activity, recent: [{ href, title: title.slice(0, 240), at: now }, ...activity.recent.filter(item => item.href !== href)].slice(0, 12) }); } catch { /* Navigation still works. */ }
}
export function clearAccountCache(uid) {
  for (const kind of PROGRESS_KINDS) {
    localStorage.removeItem(progressKey(kind, uid)); localStorage.removeItem(baseKey(kind, uid));
    transient.delete(progressKey(kind, uid)); transient.delete(baseKey(kind, uid));
  }
  notifyProgressChange();
}
if (typeof window !== "undefined") window.addEventListener("storage", event => {
  if (event.key === null || PROGRESS_KINDS.some(kind => event.key === progressKey(kind) || event.key === baseKey(kind, owner))) notifyProgressChange();
});
