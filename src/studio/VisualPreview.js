import { lazy, Suspense, useRef } from "react";
import { useInView } from "framer-motion";
const Preview = lazy(()=>import("./Preview"));

export default function VisualPreview({area}) {
  const ref=useRef(null);
  const near=useInView(ref,{once:true,margin:"500px"});
  return <div ref={ref} style={{minHeight:320}}>{near && <Suspense fallback={null}><Preview area={area}/></Suspense>}</div>;
}
