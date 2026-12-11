import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { activityStats, previousDay } from "./activity";
import { defaultActivity, getProgress, useLearningRevision } from "./progressStore";
import "./StreakIndicator.css";

export default function StreakIndicator() {
  useLearningRevision();
  const [now, setNow] = useState(Date.now);
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const activity = getProgress("activity") || defaultActivity();
  const stats = activityStats(activity, now);
  const status = stats.todayDone ? "Daily goal complete" : stats.current ? "Keep your streak going" : stats.activeDays ? "Start a new streak" : "Start your streak";
  const days = Array.from({ length: 7 }, (_, index) => {
    let day = stats.today;
    for (let i = 0; i < 6 - index; i++) day = previousDay(day);
    return day;
  });

  useEffect(() => {
    const refresh = () => { if (!document.hidden) setNow(Date.now()); };
    // Calendar days use the account's timezone. Refresh even if a tab stays open
    // overnight, and immediately on return from sleep or another tab.
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => { clearInterval(timer); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    const outside = event => { if (!root.current?.contains(event.target)) setOpen(false); };
    const escape = event => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);

  return <div className="streak" ref={root} data-complete={stats.todayDone}>
    <button ref={trigger} type="button" className="streak__trigger" title={status} aria-label={`${stats.current} day streak. ${status}`} aria-expanded={open} aria-controls={open ? "daily-streak" : undefined} onClick={() => { setNow(Date.now()); setOpen(value => !value); }}>
      <svg viewBox="0 0 24 24" width="21" height="24" fill="none" aria-hidden="true"><path d="M13 2c1 5-4 6-3 10 2-1 3-3 3-5 4 3 7 6 6 10a7 7 0 0 1-14-1c0-3 2-6 4-8-1 4 0 5 1 5-1-5 4-6 3-11Z" fill="currentColor"/><path d="M12 14c2 2 3 3 2 5a2.5 2.5 0 0 1-5-1c0-1 1-3 3-4Z" fill="var(--color-surface)"/></svg>
      <strong>{stats.current}</strong><span className="streak__dot" aria-hidden="true" />
    </button>
    {open && <section id="daily-streak" className="streak__panel" aria-label="Daily streak">
      <div className="streak__heading"><h2>{status}</h2><button aria-label="Close streak" onClick={() => { setOpen(false); trigger.current?.focus(); }}>×</button></div>
      <p className="streak__count"><strong>{stats.current}</strong> day{stats.current === 1 ? "" : "s"} <span>Best: {stats.longest}</span></p>
      <ol className="streak__week" aria-label="Last seven days">{days.map(day => <li key={day} data-active={activity.days.includes(day)} aria-label={`${day}: ${activity.days.includes(day) ? "practised" : "no practice"}`}><span>{new Intl.DateTimeFormat("en", { weekday: "narrow", timeZone: "UTC" }).format(new Date(day + "T12:00:00Z"))}</span><b aria-hidden="true">{activity.days.includes(day) ? "✓" : "·"}</b></li>)}</ol>
      <p>{stats.todayDone ? "Nice work. Come back tomorrow to build on it." : stats.current ? "Complete a lesson or practice question today to maintain your streak." : stats.activeDays ? "You missed a day. Your best streak is kept—complete a lesson or practice question to begin again." : "Complete a lesson or practice question to earn your first day."}</p>
      <Link to={activity.recent?.[0]?.href || "/java"} onClick={() => setOpen(false)}>{stats.todayDone ? "Continue learning" : "Practice now"} →</Link>
      <Link to="/learning" onClick={() => setOpen(false)}>View all progress</Link>
    </section>}
  </div>;
}
