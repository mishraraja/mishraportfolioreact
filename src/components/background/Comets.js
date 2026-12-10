import { useEffect, useState } from "react";
import { useReducedMotion } from "../../hooks/useReducedMotion";

export function Comets() {
  const reduced = useReducedMotion();
  const [hidden, setHidden] = useState(() => document.hidden);
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  return <div className="cosmos-comets" data-animated={!reduced && !hidden}>
    {[0,1,2,3].map(index => <i key={index} className={`cosmos-comet cosmos-comet--${index}`} />)}
  </div>;
}
