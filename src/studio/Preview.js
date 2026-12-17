import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useInView } from "framer-motion";
import { useScrollLocked } from "../hooks/useLockBodyScroll";
import Diagram from "./Diagram";
import scenes from "./scenes.json";
import "./Studio.css";

export default function Preview({area}){
  const group=scenes.filter(item=>item.area===area);
  const [scene,setScene]=useState(group[0]);
  const [index,setIndex]=useState(0);
  const ref=useRef(null);
  const visible=useInView(ref);
  const locked=useScrollLocked();
  const steps=[...scene.steps,...scene.normal];
  const step=steps[index];
  const href=item=>"/"+area+"/visual/"+item.id;
  return <section ref={ref} className="orbit-preview" aria-label="Interactive walkthrough">
    <div className="orbit-preview-copy">
      <span className="orbit-tag">Interactive walkthrough · {scene.track}</span>
      <h3>{scene.title}</h3>
      <p aria-live="polite"><strong>{step[2]}.</strong> {step[3]}</p>
      <div className="flow-actions">
        <button disabled={!index} onClick={()=>setIndex(index-1)} aria-label="Previous diagram step">←</button>
        <button onClick={()=>setIndex((index+1)%steps.length)}>{index===steps.length-1?"Replay":"Next step →"}</button>
        <Link to={href(scene)}>Try both outcomes ↗</Link>
      </div>
    </div>
    <div className="orbit-preview-art">
      <Diagram scene={scene} step={step} visible={visible&&!locked} onPick={node=>setIndex(steps.findIndex(pair=>pair.includes(node)))}/>
      <div className="orbit-trace">{index+1} / {steps.length} · {step[4]}</div>
    </div>
    {group.length>1 && <nav className="orbit-library" aria-label="Java walkthroughs">{group.map(item=>
      <Link key={item.id} to={href(item)} onPointerEnter={event=>{if(event.pointerType==="mouse"&&item!==scene){setScene(item);setIndex(0);}}}
        onFocus={()=>{if(item!==scene){setScene(item);setIndex(0);}}}>{item.track} ↗</Link>)}</nav>}
  </section>;
}
