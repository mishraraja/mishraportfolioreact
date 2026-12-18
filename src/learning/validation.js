const ID = /^[a-z0-9][a-z0-9:-]{0,119}$/;
const PATH = /^(?:\/learning\/(?:code|assessment|interview|tutor)(?:\?topic=[a-z-]+)?|\/studio\/[a-z-]+|\/gate\/papers\/20\d{2}-cs[12]?#q(?:[1-9]|[1-5]\d|6[0-5])|\/(dsa|java|gate)\/[a-z0-9/-]+|\/java\/simulator\?chapter=[a-z-]+)$/;
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
function requireValue(condition, message = "The backup contains invalid progress data.") {
  if (!condition) throw new Error(message);
}
function number(v) { requireValue(Number.isSafeInteger(v) && v >= 0); return v; }
function bool(v) { requireValue(typeof v === "boolean"); return v; }
function text(v, max = 240) { requireValue(typeof v === "string" && v.length <= max); return v; }
function fields(value, schema) {
  requireValue(isObject(value));
  const out = {};
  Object.entries(value).forEach(([key, item]) => {
    requireValue(Object.prototype.hasOwnProperty.call(schema, key));
    out[key] = schema[key](item);
  });
  return out;
}
function map(value, validate) {
  requireValue(isObject(value) && Object.keys(value).length <= 2000);
  return Object.fromEntries(Object.entries(value).map(([id, item]) => {
    requireValue(ID.test(id) && !["constructor", "prototype", "__proto__"].includes(id));
    return [id, validate(item)];
  }));
}
function list(value, validate, max = 2000) {
  requireValue(Array.isArray(value) && value.length <= max);
  return value.map(validate);
}
export const validDay = d => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const days = (v) => list(v, (d) => { requireValue(validDay(d)); return d; }, 3660);
export const isLearningPath = value => typeof value === "string" && /^(?:\/dsa(?:\/learn)?(?:\/[a-z0-9-]+)?|\/(?:java|gate|studio)(?:\/[a-z0-9/-]+)?)(?:\?chapter=[a-z-]+)?(?:#[a-z0-9-]+)?$/.test(value) && !value.includes("//") && !value.includes("..");
const last = (v) => v === null ? null : text(v);
const record = (v) => fields(v, { seen: bool, watched: bool, mastered: bool, masteredAt: number, reviewedAt: number, reviews: number });
export { ID, PATH, isObject, requireValue };
export function validateProgress(kind, value) {
  if (value === null) return null;
  let cleaned;
  if (kind === "dsa") {
    cleaned = fields(value, { xp: number, problems: (v) => map(v, record), days, predict: (v) => {
      const p = fields(v, { right: number, total: number });
      requireValue(p.right <= p.total); return p;
    }, radarBest: number, last });
    requireValue(["xp", "problems", "days", "predict", "radarBest", "last"].every((k) => k in cleaned));
  } else if (kind === "java") {
    cleaned = fields(value, { xp: number, concepts: (v) => map(v, bool), days, last,
      labs: (v) => map(v, (r) => { const lab = fields(r, { missions: (m) => list(m, (s) => { requireValue(ID.test(s)); return s; }), done: bool }); requireValue(Array.isArray(lab.missions) && typeof lab.done === "boolean"); return lab; }),
      bosses: (v) => map(v, (r) => { const boss = fields(r, { best: number, won: bool, perfect: bool }); requireValue(["best", "won", "perfect"].every((k) => k in boss)); return boss; }),
      games: (v) => map(v, number) });
    requireValue(["xp", "concepts", "labs", "bosses", "games", "days", "last"].every((k) => k in cleaned));
  } else if (kind === "reviews") {
    cleaned = map(value, (r) => {
      const review = fields(r, { title: text, href: (s) => { requireValue(typeof s === "string" && PATH.test(s)); return s; }, attempts: number, wrong: number, streak: number, lastAt: number, dueAt: number, lastWrongAt: number });
      requireValue(["title", "href", "attempts", "wrong", "streak", "lastAt", "dueAt", "lastWrongAt"].every((k) => k in review));
      requireValue(review.wrong <= review.attempts && review.streak <= review.attempts);
      return review;
    });
  } else if (kind === "guide") {
    cleaned = fields(value, { reviewed: v => list(v, s => { requireValue(ID.test(s)); return s; }, 100) });
    requireValue(Array.isArray(cleaned.reviewed));
  } else if (kind === "simulator") {
    cleaned = map(value, v => {
      const checkpoint = fields(v, { position: number, settings: s => fields(s, { authenticated: bool, quantity: q => { requireValue(q === "" || (Number.isFinite(q) && q >= 0 && q <= 20)); return q; }, duplicate: bool, transactional: bool, dependencyPresent: bool }), updatedAt: number });
      requireValue(checkpoint.position <= 100 && ["position", "settings", "updatedAt"].every(k => k in checkpoint));
      return checkpoint;
    });
  } else if (kind === "gate") {
    const response = v => {
      if (typeof v === "string") return text(v, 50);
      const choices = list(v, s => { requireValue(["A","B","C","D"].includes(s)); return s; }, 4);
      requireValue(new Set(choices).size === choices.length); return choices;
    };
    const exam = v => {
      const questionIds = r => list(r, id => { requireValue(typeof id === "string" && ID.test(id)); return id; }, 65);
      const result = fields(v, { startedAt: number, deadline: number, submittedAt: number, cursor: number, responses: r => { requireValue(Object.keys(r).length <= 65); return map(r, response); }, flagged: questionIds, visited: questionIds });
      requireValue(["startedAt","deadline","submittedAt","cursor","responses","flagged"].every(k => k in result));
      requireValue(result.cursor < 65 && result.deadline >= result.startedAt && result.deadline - result.startedAt <= 180*60000 && (!result.submittedAt || result.submittedAt >= result.startedAt));
      return result;
    };
    cleaned = fields(value, { lessons: v => map(v, bool), exams: v => { requireValue(Object.keys(v).length <= 30); return map(v, exam); } });
    requireValue(["lessons","exams"].every(k => k in cleaned));
  } else if (kind === "activity") {
    const location = v => {
      const r = fields(v, { href: s => { requireValue(isLearningPath(s)); return s; }, title: text, at: number });
      requireValue(["href", "title", "at"].every(k => k in r)); return r;
    };
    cleaned = fields(value, { timeZone: v => { text(v, 80); try { new Intl.DateTimeFormat("en", { timeZone: v }); } catch { requireValue(false); } return v; }, days, recent: v => list(v, location, 12) });
    requireValue(["timeZone", "days", "recent"].every(k => k in cleaned));
  } else throw new Error("Unknown progress type.");
  return cleaned;
}

