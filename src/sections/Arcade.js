import { lazy, Suspense, useRef } from "react";
import { useInView } from "framer-motion";
const Preview = lazy(() => import("../studio/Preview"));
import { Link } from "react-router-dom";
import { SectionHeading } from "../components/ui/SectionHeading";
export function ArcadeTeaser() {
  const ref = useRef(null);
  const near = useInView(ref, {once:true, margin:"600px"});
  return <section ref={ref} id="arcade" className="section"><div className="container">
    <SectionHeading index="04" eyebrow="Learning studio" title="Follow the data." description="Trace an AI tool call, compare two outcomes, then practise with code or an exam paper." />
    <div className="studio-slot">{near && <Suspense fallback={null}><Preview /></Suspense>}</div>
    <div className="learning-doors">
      <Link to="/java/simulator"><span className="eyebrow">Start here · Java & Spring Boot</span><h3>Watch an application work.</h3><p>Follow startup, requests and transactions. Change an input, create a failure, and see why the result changes.</p><strong>Open the simulator →</strong></Link>
      <Link to="/dsa"><span className="eyebrow">Next · Data structures & algorithms</span><h3>Make the algorithm visible.</h3><p>75 problems with step-by-step traces, Java and Python solutions, and short checks for understanding.</p><strong>Explore the DSA Arcade →</strong></Link>
      <Link to="/gate"><span className="eyebrow">GATE CS · 2027 study path</span><h3>Build your exam foundations.</h3><p>Syllabus-mapped lessons, five years of official CS papers, and ten timed practice mocks with answer review.</p><strong>Enter the GATE CS Arcade →</strong></Link>
    </div>
  </div></section>;
}
