import { useCallback } from "react";
import { useJavaProgress } from "../progress";
import { getLab } from "../labs";

export default function ChapterLab({ id }) {
  const { mission, labRecord } = useJavaProgress();
  const lab = getLab(id);
  const missions = lab ? labRecord(lab.id).missions : [];
  const complete = useCallback((id) => {
    if (!lab?.missions.some((item) => item.id === id)) return;
    mission(lab.id, id, lab.missions.length);
  }, [lab, mission]);

  return lab ? <section className="simulator__lab" aria-label="Hands-on simulator"><div className="simulator__lab-intro"><h3>Try it yourself</h3><p>{lab.blurb}</p><p>Use the controls below. Lab missions also count toward your existing Java progress.</p></div><lab.Component complete={complete} /><details className="simulator__missions"><summary>Lab goals ({missions.length} completed)</summary><ul>{lab.missions.map((item) => <li key={item.id}>{missions.includes(item.id) ? "✓ " : "○ "}{item.text}</li>)}</ul></details></section> : null;
}
