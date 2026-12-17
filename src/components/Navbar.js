import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { navItems } from "../data/nav";
import { profile } from "../data/profile";
import { useScrollSpy } from "../hooks/useScrollSpy";
import { useLockBodyScroll } from "../hooks/useLockBodyScroll";
import "./Navbar.css";
import { WindowControls } from "./ui/WindowControls";
import { ControlDock } from "./ControlDock";
import ChatLauncher from "../chat/ChatLauncher";
import AccountEntry from "./AccountEntry";
import StreakIndicator from "../learning/StreakIndicator";
import SearchEntry from "./SearchEntry";
const SECTION_IDS = ["home", ...navItems.map((item) => item.id)];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);
  const toggleRef = useRef(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const onHome = pathname === "/";
  const activeId = useScrollSpy(SECTION_IDS, onHome);
  const inArcade = pathname.startsWith("/dsa");
  const inJava = pathname.startsWith("/java");
  const inGate = pathname.startsWith("/gate");

  useLockBodyScroll(mobileOpen);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const menu = menuRef.current;
    const toggle = toggleRef.current;
    const controls = menu.querySelectorAll("button, a[href]");
    const first = controls[0];
    const last = controls[controls.length - 1];
    first.focus();

    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
      } else if (event.key === "Tab") {
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    function onResize() {
      if (window.innerWidth > 960) setMobileOpen(false);
    }
    menu.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      menu.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      toggle?.focus({ preventScroll: true });
    };
  }, [mobileOpen]);

  useEffect(() => {
    let previous;
    function onScroll() {
      const next = window.scrollY > 24;
      if (previous === next) return;
      previous = next;
      setScrolled(next);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Section links scroll on the home page; anywhere else they go home first.
  function go(id) {
    setMobileOpen(false);
    if (!onHome) {
      navigate("/", { state: { scrollTo: id } });
      return;
    }
    document.getElementById(id)?.scrollIntoView();
  }

  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""}`} inert={mobileOpen}>
      <div className="nav__identity">
        <button
          ref={toggleRef}
          type="button"
          className={`nav__toggle ${mobileOpen ? "nav__toggle--open" : ""}`}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls={mobileOpen ? "mobile-navigation" : undefined}
          onClick={() => setMobileOpen((v) => !v)}
        >
          <span /><span /><span />
        </button>
        <a href="/" className="nav__brand" onClick={(e) => { e.preventDefault(); go("home"); }}>
          {profile.initials}
        </a>
      </div>

      <nav className="nav__links" aria-label="Primary">
        <Link className="nav__link nav__studio" to="/studio" aria-current={pathname.startsWith("/studio")?"page":undefined}>Studio</Link>
        {navItems.map((item) => (
          <a
            key={item.id}
            href={`/#${item.id}`}
            className={`nav__link ${onHome && activeId === item.id ? "nav__link--active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              go(item.id);
            }}
          >
            {item.label}
          </a>
        ))}
        <Link
          to="/dsa"
          className={`nav__link nav__link--arcade ${inArcade ? "nav__link--active" : ""}`}
          aria-current={inArcade ? "page" : undefined}
        >
          DSA Arcade
        </Link>
        <Link
          to="/java"
          className={`nav__link nav__link--arcade ${inJava ? "nav__link--active" : ""}`}
          aria-current={inJava ? "page" : undefined}
        >
          Java Arcade
        </Link>
        <Link to="/gate" className={`nav__link nav__link--arcade ${inGate ? "nav__link--active" : ""}`} aria-current={inGate ? "page" : undefined}>GATE CS</Link>
      </nav>

      <div className="nav__actions">
        <SearchEntry />
        <ControlDock />
        <ChatLauncher />
        <StreakIndicator />
        {profile.resumeRequestUrl ? (
          <a className="nav__resume" href={profile.resumeRequestUrl}>
            🔒 Resume access
          </a>
        ) : null}
        <AccountEntry />
      </div>

      {mobileOpen && createPortal(
        <div ref={menuRef} id="mobile-navigation" className="nav__mobile" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div className="nav__mobile-window"><WindowControls title="menu" onClose={() => setMobileOpen(false)} /><span>NAVIGATION / RM</span></div>
          <div className="nav__mobile-tools" aria-label="Site controls"><ControlDock onAction={() => setMobileOpen(false)} /></div>
          <Link to="/studio" className="nav__mobile-link" onClick={()=>setMobileOpen(false)}>Systems studio</Link>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`/#${item.id}`}
              className={`nav__mobile-link ${onHome && activeId === item.id ? "nav__mobile-link--active" : ""}`}
              onClick={(e) => {
                e.preventDefault();
                go(item.id);
              }}
            >
              {item.label}
            </a>
          ))}
          <Link
            to="/dsa"
            className={`nav__mobile-link nav__mobile-link--arcade ${inArcade ? "nav__mobile-link--active" : ""}`}
            onClick={() => setMobileOpen(false)}
          >
            🕹️ DSA Arcade
          </Link>
          <Link
            to="/java"
            className={`nav__mobile-link nav__mobile-link--arcade ${inJava ? "nav__mobile-link--active" : ""}`}
            onClick={() => setMobileOpen(false)}
          >
            ☕ Java Arcade
          </Link>
          <Link to="/gate" className={`nav__mobile-link nav__mobile-link--arcade ${inGate ? "nav__mobile-link--active" : ""}`} onClick={() => setMobileOpen(false)}>GATE CS Arcade</Link>
          {profile.resumeRequestUrl ? <a className="nav__mobile-link nav__mobile-resume" href={profile.resumeRequestUrl} onClick={() => setMobileOpen(false)}>Resume access <span aria-hidden="true">↗</span></a> : null}
        </div>,
        document.body
      )}
    </header>
  );
}
