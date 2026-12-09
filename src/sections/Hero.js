import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { profile } from "../data/profile";
import { OrbitalSystem } from "../components/orbital/OrbitalSystem";
import { RequestFlow } from "../components/orbital/RequestFlow";
import { SegmentedControl } from "../components/ui/SegmentedControl";
import { useExperience } from "../context/ExperienceContext";
import "./Hero.css";

export function Hero() {
  const { unlock } = useExperience();
  const [scene, setScene] = useState("flow");
  const [exploring, setExploring] = useState(false);
  useEffect(() => {
    const discover = () => {
      if (window.scrollY <= window.innerHeight / 2) return;
      unlock("first-contact");
      window.removeEventListener("scroll", discover);
    };
    window.addEventListener("scroll", discover, { passive: true });
    discover();
    return () => window.removeEventListener("scroll", discover);
  }, [unlock]);
  return <section id="home" className="welcome section"><div className="container">
    <div className="welcome__intro">
      <div className="welcome__copy">
        <p className="eyebrow">Portfolio & learning studio</p>
        <h1 className="hero__name welcome__title" aria-label={profile.name + " | " + profile.roles[0]}>Raja Mishra<span>Java backend developer.</span></h1>
        <p className="welcome__description">{profile.headline} Explore my work, or learn how Java and Spring Boot fit together, one step at a time.</p>
        <div className="welcome__actions"><a className="hub__btn hub__btn--primary" href="#projects">Explore the work</a><Link className="hub__btn" to="/java/simulator">Open the simulator →</Link></div>
        <p className="welcome__availability"><span aria-hidden="true">●</span> {profile.openToWork ? "Open to new opportunities" : "Building with Java and Spring Boot"} · Java work since 2022</p>
      </div>
      <aside className="welcome__studio" aria-label="Start learning">
        <span className="eyebrow">A clearer place to start</span><h2>Build your mental model.</h2><p>No account needed. Choose one starting point.</p>
        <Link to="/java/simulator"><span>01</span><div><strong>Java & Spring simulator</strong><small>See what happens inside an application.</small></div><span aria-hidden="true">→</span></Link>
        <Link to="/java"><span>02</span><div><strong>Follow the learning path</strong><small>Understand the basics, then practise.</small></div><span aria-hidden="true">→</span></Link>
        <Link to="/dsa"><span>03</span><div><strong>Practise algorithms</strong><small>Walk through 75 problems visually.</small></div><span aria-hidden="true">→</span></Link>
      </aside>
    </div>
    <details className="optional-exploration welcome__explore" onToggle={(event) => setExploring(event.currentTarget.open)}>
      <summary>Explore the interactive stack and request flow</summary>
      {exploring && <div className="hero__visual"><SegmentedControl label="System visualisation" value={scene} onChange={setScene} options={[{ id: "flow", label: "Request flow" }, { id: "orbit", label: "Stack orbit" }]} /><div className="hero__scene">{scene === "orbit" ? <OrbitalSystem /> : <RequestFlow />}</div></div>}
    </details>
  </div></section>;
}
