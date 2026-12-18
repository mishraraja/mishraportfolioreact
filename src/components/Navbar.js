import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation } from "react-router-dom";
import { arcadeLinks, navItems } from "../data/nav";
import { profile } from "../data/profile";
import { useScrollSpy } from "../hooks/useScrollSpy";
import { useLockBodyScroll } from "../hooks/useLockBodyScroll";
import "./Navbar.css";
import { ControlDock } from "./ControlDock";
import AccountEntry from "./AccountEntry";
import StreakIndicator from "../learning/StreakIndicator";
import SearchEntry from "./SearchEntry";
const SECTION_IDS = ["home", ...navItems.map((item) => item.id)];

function NavigationLinks({ activeId, mobile = false, onNavigate }) {
  const base = mobile ? "nav__mobile-link" : "nav__link";
  const active = base + "--active";
  return <>
    {navItems.map(({ id, label }) => (
      <Link
        key={id}
        to={"/#" + id}
        className={activeId === id ? base + " " + active : base}
        aria-current={activeId === id ? "location" : undefined}
        onClick={onNavigate}
      >
        {label}
      </Link>
    ))}
    {arcadeLinks.map(({ to, label }) => (
      <NavLink
        key={to}
        to={to}
        onClick={onNavigate}
        className={({ isActive }) => [base, base + "--arcade", isActive && active].filter(Boolean).join(" ")}
      >
        {label}
      </NavLink>
    ))}
  </>;
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);
  const toggleRef = useRef(null);
  const { pathname } = useLocation();
  const onHome = pathname === "/";
  const activeId = useScrollSpy(SECTION_IDS, onHome);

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
        <Link to="/" className="nav__brand" aria-label={profile.initials + " " + profile.name + " home"}>
          <span className="nav__monogram">{profile.initials}</span>{" "}<span className="nav__name" aria-hidden="true">{profile.name}</span>
        </Link>
      </div>

      <nav className="nav__links" aria-label="Primary">
        <NavigationLinks activeId={onHome ? activeId : null} />
      </nav>

      <div className="nav__actions">
        <SearchEntry />
        <ControlDock />
        <StreakIndicator />
        {profile.resumeRequestUrl ? (
          <a className="nav__resume" href={profile.resumeRequestUrl}>
            Resume access
          </a>
        ) : null}
        <AccountEntry />
      </div>

      {mobileOpen && createPortal(
        <div ref={menuRef} id="mobile-navigation" className="nav__mobile" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div className="nav__mobile-window"><span>Menu</span><button type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)}>Close</button></div>
          <NavigationLinks mobile activeId={onHome ? activeId : null} onNavigate={() => setMobileOpen(false)} />
          <div className="nav__mobile-tools"><ControlDock onAction={() => setMobileOpen(false)} /></div>
          {profile.resumeRequestUrl ? <a className="nav__mobile-link nav__mobile-resume" href={profile.resumeRequestUrl} onClick={() => setMobileOpen(false)}>Resume access <span aria-hidden="true">↗</span></a> : null}
        </div>,
        document.body
      )}
    </header>
  );
}
