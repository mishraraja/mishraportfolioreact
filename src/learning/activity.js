import { activityDay } from "./progressStore";
export function previousDay(day) { const date = new Date(day + "T12:00:00Z"); date.setUTCDate(date.getUTCDate() - 1); return date.toISOString().slice(0,10); }
export function activityStats(activity, now = Date.now()) {
  const today = activityDay(now, activity?.timeZone || "UTC");
  const days = [...new Set(activity?.days || [])].filter(day => day <= today).sort();
  const all = new Set(days);
  let cursor = all.has(today) ? today : previousDay(today), current = 0, longest = 0, run = 0, previous;
  while (all.has(cursor)) { current++; cursor = previousDay(cursor); }
  for (const day of days) { run = previous === previousDay(day) ? run + 1 : 1; longest = Math.max(longest, run); previous = day; }
  return { today, current, longest, activeDays: days.length, todayDone: all.has(today) };
}
