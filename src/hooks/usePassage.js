import { useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "./useReducedMotion";

// Progress is local to the visible illustration. Never intercept scroll input.
export function usePassage(paint, throughView = false) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (reduced || !window.IntersectionObserver) {
      paint(el, 1, false);
      return undefined;
    }
    let frame, target, progress, lastTime, held;
    let dirty = true;
    function draw(now) {
      frame = null;
      if (dirty) {
        dirty = false;
        if (throughView) {
          const {top,height} = el.getBoundingClientRect();
          const h = window.innerHeight;
          target = Math.max(0, Math.min(1, (h*.84-top)/(h*.44+height*.45)));
        } else {
          const distance = el.parentElement.offsetHeight - el.offsetHeight;
          held = distance > 2 && getComputedStyle(el).position === "sticky";
          target = held ? Math.max(0, Math.min(1, el.offsetTop / distance)) : 1;
        }
      }
      // Ease small wheel increments only. Anchor jumps must restore immediately.
      if (progress == null || !held || Math.abs(target - progress) > .18) {
        progress = target;
      } else {
        const elapsed = Math.min(32, now - lastTime);
        progress += (target - progress) * (1 - Math.exp(-elapsed / 55));
        if (Math.abs(target - progress) < .0005) progress = target;
      }
      lastTime = now;
      paint(el, progress, held);
      if (progress !== target) frame = requestAnimationFrame(draw);
    }
    function schedule() {
      dirty = true;
      if (frame == null) frame = requestAnimationFrame(draw);
    }
    function detach() {
      el.removeAttribute("data-visible");
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      progress = undefined;
      frame = null;
    }
    function restore() {
      cancelAnimationFrame(frame);
      progress = undefined;
      dirty = true;
      draw(performance.now());
    }
    restore();
    const size = window.ResizeObserver && new ResizeObserver(restore);
    size?.observe(el.parentElement);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return detach();
      el.setAttribute("data-visible","");
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      schedule();
    }, {rootMargin:"100px"});
    observer.observe(el);
    return () => { observer.disconnect(); size?.disconnect(); detach(); };
  }, [paint, reduced, throughView]);
  return ref;
}

function traceSection(el,progress) {
  el.style.setProperty("--reading",progress);
}
export function useReadingLine() {
  return usePassage(traceSection,true);
}
