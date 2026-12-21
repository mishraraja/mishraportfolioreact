import { useCallback, useState } from "react";
import { usePassage } from "./usePassage";
import { useReducedMotion } from "./useReducedMotion";

// A pinned scene spends one equal stretch of native scroll on each frame.
// Reading backwards or jumping to an anchor restores the same frame.
export function useScrollStory(count = 3) {
  const reduced = useReducedMotion();
  const [step,setStep] = useState(0);
  const paint = useCallback((el,p,held) => {
    el.style.setProperty("--progress",p);
    setStep(Math.min(count-1, Math.floor(p*count)));
    el.toggleAttribute("data-static", !held);
  },[count]);
  const ref = usePassage(paint);
  return {ref,step,reduced};
}
