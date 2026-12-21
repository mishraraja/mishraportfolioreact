import { Link } from "react-router-dom";
import { SectionHeading } from "../components/ui/SectionHeading";
export function ArcadeTeaser() {
  return <section id="arcade" className="section"><div className="container">
    <SectionHeading index="04" eyebrow="Learning arcades" title="Practise what you just traced." description="Try a Spring Boot transaction, step through an algorithm or work through a GATE question." />
    <div className="learning-doors">
      <Link to="/java/simulator"><span className="eyebrow">Start here · Java & Spring Boot</span><h3>Watch an application work.</h3><p>Follow startup, requests and transactions. Change an input, create a failure, and see why the result changes.</p><strong>Open the simulator →</strong></Link>
      <Link to="/dsa"><span className="eyebrow">Next · Data structures & algorithms</span><h3>Make the algorithm visible.</h3><p>75 problems with step-by-step traces, Java and Python solutions, and short checks for understanding.</p><strong>Explore the DSA Arcade →</strong></Link>
      <Link to="/gate"><span className="eyebrow">GATE CS · 2027 study path</span><h3>Build your exam foundations.</h3><p>Syllabus-mapped lessons, five years of official CS papers, and ten timed practice mocks with answer review.</p><strong>Enter the GATE CS Arcade →</strong></Link>
    </div>
  </div></section>;
}
