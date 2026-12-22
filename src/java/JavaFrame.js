import { Link, NavLink } from "react-router-dom";
import { JavaProgressProvider, useJavaProgress } from "./progress";
import "../dsa/sharedStyles";
import "./JavaArcade.css";

const LINKS = [
  { to: "/java", label: "Start here", icon: "01", end: true },
  { to: "/java/simulator", label: "Simulator", icon: "02" },
  { to: "/java/aws", label: "AWS", icon: "☁" },
  { to: "/java/interview", label: "Interview questions", icon: "03" },
  { to: "/java/labs", label: "Labs", icon: "🧪" },
  { to: "/java/revise", label: "Revision", icon: "↗" },
  { to: "/learning", label: "Progress", icon: "+" },
];

function XpPill() {
  const { xp, level, streak } = useJavaProgress();
  return (
    <Link to="/java" className="arcade-xp" aria-label={`Level: ${level.name}, ${xp} XP${streak ? `, ${streak}-day streak` : ""}`}>
      <span aria-hidden="true">{level.emoji}</span>
      <span className="arcade-xp__name">{level.name}</span>
      <span className="arcade-xp__num">{xp} XP</span>
      {streak ? <span className="arcade-xp__streak">🔥 {streak}</span> : null}
    </Link>
  );
}

export function JavaFrame({ children }) {
  return (
    <JavaProgressProvider>
      <div className="arcade jarcade">
        <div className="container">
          <nav className="arcade-nav" aria-label="Backend Arcade">
            <Link to="/java" className="arcade-nav__brand">
              <span aria-hidden="true">☕</span> Backend Arcade
            </Link>
            <div className="arcade-nav__links">
              {LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => "arcade-nav__link" + (isActive ? " is-active" : "")}>
                  <span aria-hidden="true">{link.icon}</span> {link.label}
                </NavLink>
              ))}
            </div>
            <XpPill />
          </nav>

          {children}
        </div>
      </div>
    </JavaProgressProvider>
  );
}
