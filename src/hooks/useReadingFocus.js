import { useCallback, useLayoutEffect, useReducer, useRef } from "react";

// Only explicit navigation requests move the viewport; playback and saved-state
// updates must leave the reader's scroll position and keyboard focus alone.
export function revealReading(element, { focus = true, always = true } = {}) {
  if (!element) return;
  const inset = Math.max(0, document.querySelector(".nav")?.getBoundingClientRect().bottom || 0) + 12;
  const box = (element.closest("[data-reading-workspace]") || element).getBoundingClientRect();
  if (focus) element.focus({ preventScroll: true });
  if (always || box.top < inset || box.bottom > window.innerHeight - 12) {
    window.scrollTo({ top: Math.max(0, window.scrollY + box.top - inset), behavior: "instant" });
  }
}

export function useReadingFocus(options) {
  const ref = useRef(null);
  const pending = useRef(false);
  const [, refresh] = useReducer(value => value + 1, 0);
  useLayoutEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    if (ref.current) ref.current.scrollTop = 0;
    const start = options?.startAt && ref.current?.querySelector(options.startAt);
    if (start) ref.current.scrollTop += start.getBoundingClientRect().top - ref.current.getBoundingClientRect().top - 12;
    const content = ref.current?.querySelector("[data-reading-content]");
    if (content) content.scrollTop = 0;
    revealReading(ref.current, options);
  });
  const request = useCallback(() => { pending.current = true; refresh(); }, []);
  return [ref, request];
}
