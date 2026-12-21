import { useEffect, useRef } from "react";
import { useReducedMotion } from "./useReducedMotion";

// Progress is local to the visible illustration. Never intercept scroll input.
export function usePassage(paint, still = 1) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (reduced || !window.IntersectionObserver) {
      paint(el, still);
      return undefined;
    }
    let frame;
    function draw() {
      frame = null;
      const { top, height } = el.getBoundingClientRect();
      const distance = window.innerHeight * .54 + height;
      const progress = (window.innerHeight * .82 - top) / distance;
      paint(el, Math.min(1, Math.max(0, progress)));
    }
    function schedule() {
      if (frame == null) frame = requestAnimationFrame(draw);
    }
    function detach() {
      el.removeAttribute("data-visible");
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      frame = null;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return detach();
      el.setAttribute("data-visible","");
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      schedule();
    }, {rootMargin:"100px"});
    observer.observe(el);
    return () => { observer.disconnect(); detach(); };
  }, [paint, reduced, still]);
  return ref;
}
