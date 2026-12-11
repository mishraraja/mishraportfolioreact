import { cacheCloudProgress, getBaseline, getProgress, PROGRESS_KINDS, progressOwner, setSyncRetry, setSyncState, subscribeProgress } from "./progressStore";
import { mergeProgress } from "./mergeProgress";
const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);

export function startProgressSync(uid, service) {
  let stopped = false, running = false, loaded = false, timer, failures = 0;
  const active = () => !stopped && progressOwner() === uid;
  const dirty = () => PROGRESS_KINDS.filter(kind => !equal(getProgress(kind, uid), getBaseline(kind, uid)));
  async function run(refresh = false) {
    if (!active() || running) return;
    running = true; clearTimeout(timer);
    let failed = false;
    try {
      if (!loaded || refresh) {
        setSyncState("loading");
        const remote = await service.load(uid);
        if (!active()) return;
        for (const kind of PROGRESS_KINDS) {
          cacheCloudProgress(kind, mergeProgress(kind, remote[kind], getBaseline(kind, uid), getProgress(kind, uid)), remote[kind], uid);
        }
        loaded = true;
      }
      const pending = dirty();
      if (pending.length) setSyncState("saving");
      for (const kind of pending) {
        const base = getBaseline(kind, uid), local = getProgress(kind, uid);
        const saved = await service.save(uid, kind, base, local);
        if (!active()) return;
        // Keep edits made while the request was in flight in the local outbox.
        cacheCloudProgress(kind, mergeProgress(kind, saved, local, getProgress(kind, uid)), saved, uid);
      }
      failures = 0;
      if (active()) setSyncState(dirty().length ? "saving" : "saved", Date.now());
    } catch (error) {
      failed = true;
      if (active()) {
        setSyncState(navigator.onLine === false ? "offline" : "error");
        // Configuration/permission errors need attention, not repeated requests.
        if (!["permission-denied", "failed-precondition", "not-found"].includes(error.code)) {
          failures++; timer = setTimeout(() => run(), Math.min(60000, 2000 * 2 ** Math.min(failures, 5)));
        }
      }
    } finally {
      running = false;
      if (active() && !failed && loaded && dirty().length) schedule();
    }
  }
  function schedule() {
    if (!active() || running) return;
    setSyncState("saving");
    clearTimeout(timer); timer = setTimeout(() => run(), 750);
  }
  const unsubscribe = subscribeProgress(() => { if (dirty().length) schedule(); });
  const resume = () => run(true);
  window.addEventListener("online", resume); window.addEventListener("focus", resume);
  setSyncRetry(resume);
  run();
  return () => { stopped = true; clearTimeout(timer); unsubscribe(); window.removeEventListener("online", resume); window.removeEventListener("focus", resume); setSyncRetry(() => {}); };
}
