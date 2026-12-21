import { useCallback, useLayoutEffect, useState } from "react";
import { usePassage } from "./usePassage";
import { useReducedMotion } from "./useReducedMotion";

// The sticky child travels within its parent. Keep the same chapters available
// by keyboard and when the visitor disables motion.
export function useScrollStory() {
  const reduced = useReducedMotion();
  const [step,setStep] = useState(0);
  const paint = useCallback(el => {
    const distance = el.parentElement.offsetHeight - el.offsetHeight;
    if (distance <= 1) return;
    const p = Math.max(0,Math.min(1,el.offsetTop / distance));
    el.style.setProperty("--progress",p);
    setStep(Math.min(2,Math.floor(p*3)));
  },[]);
  const ref = usePassage(paint);
  useLayoutEffect(()=>{
    const el = ref.current;
    if (reduced) el.style.removeProperty("--progress");
    else paint(el);
  },[reduced,paint,ref]);
  function select(i) {
    const el = ref.current;
    const track = el.parentElement;
    const distance = track.offsetHeight - el.offsetHeight;
    if (distance <= 1 || reduced) {
      el.style.setProperty("--progress",i/2);
      setStep(i);
      return;
    }
    const top = window.scrollY + track.getBoundingClientRect().top - parseFloat(getComputedStyle(el).top);
    window.scrollTo({top:top+distance*(i+.5)/3,behavior:"instant"});
  }
  return {ref,step,select,reduced};
}
