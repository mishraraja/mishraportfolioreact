import { useCallback, useLayoutEffect, useState } from "react";
import { usePassage } from "./usePassage";
import { useReducedMotion } from "./useReducedMotion";

// A pinned scene spends one equal stretch of native scroll on each frame.
// Reading backwards or jumping to an anchor restores the same frame.
export function useScrollStory(count = 3) {
  const reduced = useReducedMotion();
  const [step,setStep] = useState(0);
  const paint = useCallback(el => {
    const track = el.parentElement;
    const distance = track.offsetHeight - el.offsetHeight;
    const held = distance > 2 && getComputedStyle(el).position === "sticky";
    const p = held ? Math.max(0,Math.min(1,el.offsetTop / distance)) : 1;
    el.style.setProperty("--progress",p);
    setStep(Math.min(count-1, Math.floor(p*count)));
    el.toggleAttribute("data-static", !held);
  },[count]);
  const ref = usePassage(paint);
  useLayoutEffect(()=>{
    const el = ref.current;
    paint(el);
    const observer = window.ResizeObserver && new ResizeObserver(()=>paint(el));
    observer?.observe(el.parentElement);
    return ()=>observer?.disconnect();
  },[ref,paint,reduced]);
  return {ref,step,reduced};
}
