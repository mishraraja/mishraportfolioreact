import { useState } from "react";
import "./Checkpoint.css";

export default function Checkpoint({item}) {
  const [pick, choose] = useState(null);
  const [stage, show] = useState(2);
  const [alternate, switchPath] = useState(false);
  if (!item) return null;
  const {question,options,answer,why,variant}=item;
  const steps=alternate?variant.steps:item.steps;
  return <section className="reason-lab" aria-label="Prediction challenge">
    <small>{alternate?"Compare outcomes":"Predict the outcome"}</small>
    <h3>{alternate?variant.action:question}</h3>
    <div className="reason-track" aria-hidden="true"><i style={{transform:"scaleX("+((stage+1)/3)+")"}}/></div>
    <div className="reason-flow">
      {steps.map((step,i)=><button key={i} type="button" aria-pressed={i===stage}
        onClick={()=>{show(i);choose(null);}} data-past={stage>=i}>
        <b>{i+1}</b>{i<=stage?step:"Reveal step "+(i+1)}
      </button>)}
    </div>
    <div className="reason-choices">
      {stage<2 ? <button onClick={()=>show(stage+1)}>Next step →</button> : alternate ? null :
        options.map((option,i)=><button key={option} type="button" aria-pressed={pick===i}
          onClick={()=>choose(i)}>{option}</button>)}
      {variant && (alternate || pick!==null) && <button type="button" onClick={()=>{switchPath(!alternate);show(alternate?2:0);choose(null);}}>{alternate?"Original case":variant.action+" →"}</button>}
      <button type="button" onClick={()=>{show(0);choose(null);}}>↺ Replay</button>
    </div>
    <div role="status">{alternate && stage===2 && <p className="reason-feedback"><strong>{variant.result}. </strong>{variant.reason}</p>}{pick!==null && <p className="reason-feedback" key={pick}>
      <strong>{pick===answer?"Correct. ":"The result is “"+options[answer]+"”. "}</strong>{why}
    </p>}</div>
  </section>;
}
