import { lazy, Suspense } from "react";

const Drawing = lazy(()=>import("./WalkDrawing"));

// The cursor passes a midpoint at each change of chapter.
export function followRoute(el,p,held) {
  const leg = p < .5 ? 0 : 1;
  const t = Math.max(0,Math.min(1,(p - leg/3 - .18)/.3067));
  const at = leg + t*t*(3-2*t);
  const focus = held ? Math.min(1,p*6,(1-p)*7) : 0;
  el.style.setProperty("--route-x", (at-1)*205+"px");
  el.style.setProperty("--route-y", Math.abs(at-1)*55+"px");
  el.style.setProperty("--pan", (1-at)*focus*105+"px");
  el.style.setProperty("--zoom", 1 + focus*(.33-.19*Math.sin(t*Math.PI)));
  el.style.setProperty("--draw",1-at/2);
}

export function WalkArt({kind,step}) {
  return <div className={"walk-art walk-"+kind} aria-hidden="true">
    <Suspense fallback={null}><Drawing kind={kind} step={step}/></Suspense>
  </div>;
}
