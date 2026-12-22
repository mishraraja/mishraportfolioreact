import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Player } from "../../studio/Studio";
import { CodeBlock } from "../../dsa/components/CodeBlock";
import { useTitle } from "../../dsa/useTitle";
import { getProgress, progressOwner, useLearningRevision } from "../../learning/progressStore";
import lessons from "./lessons.json";
import "./AwsCourse.css";

function VisibilityLab() {
  const [work,setWork]=useState(45);
  const [timeout,setTimeoutSeconds]=useState(30);
  const gap=work-timeout;
  return <section className="aws-timing">
    <h2>Can another worker receive the same message?</h2>
    <p>In this separate experiment, A receives the message at second zero and deletes it immediately after processing. Assume no visibility extensions.</p>
    {[[work,setWork,"Processing time"],[timeout,setTimeoutSeconds,"Visibility timeout"]].map(([value,change,label])=>
      <label key={label}>{label} · {value} seconds
        <input type="range" aria-label={label} min="5" max="60" step="5" value={value} onChange={e=>change(Number(e.target.value))}/>
        <span aria-hidden="true"><i style={{transform:"scaleX("+value/60+")"}}/></span>
      </label>)}
    <p role="status">{gap>0 ? "The message can reappear "+gap+" seconds before deletion. B could start while A is still working." :
      gap===0 ? "Deletion and expiry coincide. A small delay can expose the message again." :
      "A deletes the message "+(-gap)+" seconds before expiry. That leaves a buffer for delays."}</p>
    <p>Try 10 seconds of work with a 60-second timeout. If A crashes immediately, the long timeout also delays recovery. Always handle duplicates, even when the timer looks safe.</p>
  </section>;
}

export default function AwsCourse(){
  const {topic}=useParams();
  const scene=lessons.find(item=>item.href==="/java/aws"+(topic?"/"+topic:""));
  useTitle(scene?"AWS simulator · "+scene.title:"AWS simulator",scene?.summary,!!scene);
  useLearningRevision();
  if(!scene)return <Navigate replace to="/java/aws"/>;
  const reviews=getProgress("reviews");
  const passed=item=>reviews?.["aws:"+item.id]?.streak>0;
  return <article className="orbit-studio aws-course">
    <header className="orbit-head"><span>AWS for Java developers</span>
      <Link to="/learning">{lessons.filter(passed).length} / {lessons.length} checks passed ↗</Link>
    </header>
    <p>Interactive simulation · No AWS account or cloud resources required.</p>
    <nav className="orbit-tabs" aria-label="AWS lessons">
      {lessons.map((item,i)=><Link key={item.id} to={item.href} aria-current={scene===item?"page":undefined}>
        <span>{passed(item)?"✓":"0"+(i+1)}</span>{item.track}
      </Link>)}
    </nav>
    <Player scene={scene} reviewId={"aws:"+scene.id} key={progressOwner()+":"+scene.id}>
      {scene.id==="queue" && <VisibilityLab/>}
      <section className="aws-java">
        <div><span className="orbit-tag">Java example</span><h2>{scene.example}</h2><p>{scene.note}</p></div>
        <CodeBlock code={scene.code}/>
      </section>
    </Player>
  </article>;
}
