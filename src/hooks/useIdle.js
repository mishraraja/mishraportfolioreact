import { useEffect, useState } from "react";

/** Check the last input time at the deadline instead of restarting a timer on every event. */
export function useIdle(ms = 45000, enabled = true) {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    setIdle(false);
    if (!enabled) return;
    let last = Date.now();
    let timer = setTimeout(check, ms);
    function check() {
      const remaining = ms - (Date.now() - last);
      if (remaining > 0) timer = setTimeout(check, remaining);
      else { timer = null; setIdle(true); }
    }
    function reset() {
      last = Date.now();
      if (timer !== null) return;
      setIdle(false);
      timer = setTimeout(check, ms);
    }
    const events = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"];
    events.forEach(e => window.addEventListener(e, reset, { passive: true }));
    return () => {
      events.forEach(e => window.removeEventListener(e, reset));
      clearTimeout(timer);
    };
  }, [ms, enabled]);

  return enabled && idle;
}
