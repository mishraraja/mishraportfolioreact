import { WalkArt, followRoute } from "./WalkArt";
import { useScrollStory } from "../hooks/useScrollStory";
import { Link } from "react-router-dom";
import { SectionHeading } from "../components/ui/SectionHeading";
export function ArcadeTeaser() {
  const {ref,step}=useScrollStory(3,followRoute);
  return <section id="arcade" className="section"><div className="container scroll-run learn-story"><div className="scroll-scene" data-step={step} ref={ref}>
    <SectionHeading pinned index="04" eyebrow="Learning arcades" title="Java, algorithms and GATE CS" description="Choose a simulator, a coding problem or an exam paper." />
      <WalkArt kind="lessons" step={step}/>
    <p className="learn-caption story-frame" key={step}>{["01 / Trace a transaction in Java","02 / Inspect the data structure","03 / Apply the idea to a GATE question"][step]}</p>
    <div className="learning-doors">
      <Link aria-current={step===0?"step":undefined} to="/java/simulator"><span className="eyebrow">Start here · Java & Spring Boot</span><h3>Spring Boot simulator</h3><p>What happens to a database update when an order fails? Try it with and without a transaction.</p><strong>Open the simulator →</strong></Link>
      <Link aria-current={step===1?"step":undefined} to="/dsa"><span className="eyebrow">Next · Data structures & algorithms</span><h3>Algorithm visualiser</h3><p>Pause a trace to predict the next move, then compare the Java and Python solutions.</p><strong>Explore the DSA Arcade →</strong></Link>
      <Link aria-current={step===2?"step":undefined} to="/gate"><span className="eyebrow">GATE CS · 2027 study path</span><h3>GATE CS practice</h3><p>Study a topic, solve a past paper or take one of ten timed mock tests.</p><strong>Enter the GATE CS Arcade →</strong></Link>
    </div>
  </div></div></section>;
}
