import { getProgress, commitBulkProgress, progressKey, progressOwner, PROGRESS_KINDS } from "./progressStore";
import { mergeProgress } from "./mergeProgress";
import { validateProgress } from "./validation";

export function importPreviousProgress() {
  const uid = progressOwner();
  if (!uid) throw new Error("Sign in before adding previous progress.");
  const changes = [];
  for (const kind of PROGRESS_KINDS) {
    const guest = getProgress(kind, null);
    if (!guest) continue;
    const next = validateProgress(kind, mergeProgress(kind, getProgress(kind, uid), null, guest));
    changes.push([progressKey(kind, uid), JSON.stringify(next)], [progressKey(kind, null), null]);
  }
  const before = new Map(changes.map(([key]) => [key, localStorage.getItem(key)]));
  const written = [];
  try {
    for (const [key, value] of changes) {
      if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value);
      written.push(key);
    }
  } catch {
    for (const key of written.reverse()) {
      try { if (before.get(key) === null) localStorage.removeItem(key); else localStorage.setItem(key, before.get(key)); } catch { /* Retain remaining original records. */ }
    }
    throw new Error("Previous progress could not be added. Please try again.");
  }
  commitBulkProgress(written);
}
