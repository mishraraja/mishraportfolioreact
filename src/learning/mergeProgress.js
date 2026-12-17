// Three-way merges apply only this device's changes to the latest account
// record. Unrelated progress on another device survives a transaction retry.
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
function mergeValue(remote, base, local) {
  if (equal(base, local)) return remote;
  // A removed record has no fields to apply a partial update to.
  if (remote == null) return local;
  if (Array.isArray(local)) {
    if (!Array.isArray(remote)) return local;
    const previous = base || [], latest = remote || [];
    const removed = new Set(previous.filter(value => !local.includes(value)));
    return [...new Set([...latest.filter(value => !removed.has(value)), ...local.filter(value => !previous.includes(value))])];
  }
  if (object(local)) {
    const out = { ...(remote || {}) };
    for (const key of new Set([...Object.keys(base || {}), ...Object.keys(local)])) {
      if (equal(base?.[key], local[key])) continue;
      if (!(key in local)) delete out[key];
      else out[key] = mergeValue(remote?.[key], base?.[key], local[key]);
    }
    return out;
  }
  return local;
}
export function mergeProgress(kind, remote, base, local) {
  if (equal(local, base)) return remote;
  if (local === null || remote == null) return local;
  const merged = mergeValue(remote, base, local);
  if (kind === "gate") {
    // Never combine responses from a retake with an earlier timed session.
    for (const [id, attempt] of Object.entries(local.exams)) {
      const other = remote?.exams?.[id];
      if (!other) continue;
      if (other.startedAt !== attempt.startedAt) merged.exams[id] = other.startedAt > attempt.startedAt ? other : attempt;
      else if (other.submittedAt || attempt.submittedAt) merged.exams[id] = other.submittedAt >= attempt.submittedAt ? other : attempt;
      else {
        // Treat each saved answer as a unit. Unioning choice arrays could
        // fabricate a response that neither device selected.
        for (const [question, answer] of Object.entries(attempt.responses)) {
          if (!equal(answer, base?.exams?.[id]?.responses[question])) merged.exams[id].responses[question] = answer;
        }
      }
    }
  }
  if (kind === "activity") {
    merged.timeZone = remote?.timeZone || local.timeZone;
    merged.days = [...new Set([...(remote?.days || []), ...local.days])].sort().slice(-3660);
    const recent = new Map();
    for (const entry of [...(remote?.recent || []), ...local.recent]) {
      if (!recent.has(entry.href) || recent.get(entry.href).at < entry.at) recent.set(entry.href, entry);
    }
    merged.recent = [...recent.values()].sort((a,b) => b.at - a.at).slice(0, 12);
  }
  if (kind === "dsa" || kind === "java") {
    merged.days = [...new Set([...(remote?.days || []), ...local.days])].sort().slice(-3660);
    merged.xp = Math.max(0, (remote?.xp || 0) + local.xp - (base?.xp || 0));
  }
  if (kind === "dsa" && remote) {
    merged.radarBest = Math.max(remote.radarBest, local.radarBest);
    for (const name of ["right", "total"]) merged.predict[name] = remote.predict[name] + local.predict[name] - (base?.predict?.[name] || 0);
    for (const [id, record] of Object.entries(local.problems)) if (remote.problems[id]) {
      for (const field of ["seen", "watched", "mastered"]) if (record[field] || remote.problems[id][field]) merged.problems[id][field] = true;
      for (const field of ["reviewedAt", "reviews"]) if (field in record || field in remote.problems[id]) merged.problems[id][field] = Math.max(record[field] || 0, remote.problems[id][field] || 0);
    }
  }
  if (kind === "java" && remote) {
    for (const [id, record] of Object.entries(local.bosses)) if (remote.bosses[id]) {
      merged.bosses[id] = { best: Math.max(record.best, remote.bosses[id].best), won: record.won || remote.bosses[id].won, perfect: record.perfect || remote.bosses[id].perfect };
    }
    for (const [id, record] of Object.entries(local.labs)) if (remote.labs[id]) {
      merged.labs[id] = { missions: [...new Set([...remote.labs[id].missions, ...record.missions])], done: record.done || remote.labs[id].done };
    }
    for (const [id, score] of Object.entries(local.games)) merged.games[id] = Math.max(score, remote.games[id] || 0);
  }
  if (kind === "simulator" || kind === "reviews") {
    const timestamp = kind === "simulator" ? "updatedAt" : "lastAt";
    for (const [key, value] of Object.entries(local)) {
      if (!equal(base?.[key], value) && (!remote?.[key] || value[timestamp] >= remote[key][timestamp])) merged[key] = value;
      else if (remote?.[key]) merged[key] = remote[key];
    }
  }
  return merged;
}
