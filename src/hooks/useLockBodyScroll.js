import { useLayoutEffect, useSyncExternalStore } from "react";

let locks = 0;
let original;
const listeners = new Set();
const subscribe = listener => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const isLocked = () => locks > 0;
export function useScrollLocked() {
  return useSyncExternalStore(subscribe, isLocked, () => false);
}

export function useLockBodyScroll(locked) {
  useLayoutEffect(() => {
    if (!locked) return;
    // Overlays may close in a different order than they opened.
    if (++locks === 1) {
      original = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      listeners.forEach(listener => listener());
    }
    return () => {
      if (--locks === 0) {
        document.body.style.overflow = original;
        listeners.forEach(listener => listener());
      }
    };
  }, [locked]);
}
