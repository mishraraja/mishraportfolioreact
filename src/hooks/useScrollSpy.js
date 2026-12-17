import { useEffect, useState } from "react";

/** Tracks which section id is currently most visible in the viewport. */
export function useScrollSpy(ids, enabled = true) {
  const [activeId, setActiveId] = useState(ids[0]);

  useEffect(() => {
    if (!enabled || !window.IntersectionObserver) return;
    setActiveId(ids[0]);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-80px 0px -35% 0px", threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids, enabled]);

  return activeId;
}
