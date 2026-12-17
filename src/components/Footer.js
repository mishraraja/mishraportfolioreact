import { Link } from "react-router-dom";
import { profile } from "../data/profile";
import { arcadeLinks, navItems } from "../data/nav";
import { useExperience } from "../context/ExperienceContext";
import { sfx } from "../lib/sound";
import "./Footer.css";

export function Footer() {
  const year = new Date().getFullYear();
  const { unlockedCount, total, rank, setTrophyOpen } = useExperience();
  const found = unlockedCount > 0;

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__top">
          <div className="footer__identity">
            <Link to="/" className="footer__brand">{profile.name}</Link>
            <p>{profile.headline}</p>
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
          </div>
        </div>

        {/* The scoreboard, stated plainly, so nobody leaves without knowing
            there was something to find. */}
        <button
          type="button"
          className="footer__hunt"
          onClick={() => {
            setTrophyOpen(true);
            sfx.open();
          }}
          onPointerEnter={sfx.hover}
        >
          <span className="footer__hunt-bar" aria-hidden="true">
            <span
              className="footer__hunt-fill"
              style={{ width: (unlockedCount / total) * 100 + "%" }}
            />
          </span>
          <span className="footer__hunt-text">
            {found ? (
              <>
                <strong>{rank}</strong> — you have found {unlockedCount} of {total} hidden things
                on this site.
              </>
            ) : (
              <>
                There are <strong>{total} hidden things</strong> on this site. You have found none
                of them yet.
              </>
            )}
          </span>
          <span className="footer__hunt-cta">Open the list</span>
        </button>

        <div className="footer__bottom">
          <span>
            © {year} {profile.name}. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
