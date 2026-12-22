import { Link } from "react-router-dom";
import { profile } from "../data/profile";
import { arcadeLinks, navItems } from "../data/nav";
import { useExperience } from "../context/ExperienceContext";
import { sfx } from "../lib/sound";
import "./Footer.css";

export function Footer() {
  const year = new Date().getFullYear();
  const { unlockedCount, total, setTrophyOpen } = useExperience();


  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__top">
          <div className="footer__identity">
            <Link to="/" className="footer__brand">{profile.name}</Link>
            <p>{profile.headline}</p>
            <Link className="footer__plan" to="/learning/tutor">Open lesson tutor <span aria-hidden="true">{"\u2197"}</span></Link>
          </div>

          <nav className="footer__nav" aria-label="Portfolio">
            <strong>Portfolio</strong>
            {navItems.map((item) => (
              <Link key={item.id} to={"/#" + item.id} onPointerEnter={sfx.hover}>
                {item.label}
              </Link>
            ))}
            <Link to="/engineering">Engineering</Link>
          </nav>

          <nav className="footer__nav" aria-label="Learning">
            <strong>Learning</strong>
            {arcadeLinks.map(({ to, label }) => <Link key={to} to={to}>{label}</Link>)}
            <Link to="/learning">Learning tools</Link>
            <Link to="/java/simulator">Java simulator</Link>
            <Link to="/learning/code">Java playground</Link>
          </nav>

          <div className="footer__socials">
            <strong>Connect</strong>
            {profile.social.github ? (
              <a href={profile.social.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            ) : null}
            <a href={profile.social.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            {profile.social.twitter && (
              <a href={profile.social.twitter} target="_blank" rel="noreferrer">X (Twitter)</a>
            )}
            {profile.social.instagram && <a href={profile.social.instagram} target="_blank" rel="noreferrer">Instagram</a>}
          </div>
        </div>

        <div className="footer__bottom">
          <button className="footer__discover" type="button" onClick={() => {setTrophyOpen(true);sfx.open();}}>Secrets found: {unlockedCount} of {total}</button>
          <span>
            © {year} {profile.name}. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
