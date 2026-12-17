import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { navItems } from "../data/nav";
import { profile } from "../data/profile";
import { useLockBodyScroll } from "../hooks/useLockBodyScroll";
import { useExperience } from "../context/ExperienceContext";
import { sfx } from "../lib/sound";
import "./CommandPalette.css";
import { WindowControls } from "./ui/WindowControls";
import { useDialogFocus } from "../hooks/useDialogFocus";
import { searchContent } from "../search/contentSearch";
import { loadContentSearch } from "../search/loadSearch";

const LEARN = [
  { id: "studio", label: "Systems studio · Visual lessons and narration", icon: "◈", path: "/studio" },
  { id: "gate", label: "GATE CS: syllabus, lessons, past papers and mock tests", icon: "◎", path: "/gate" },
  { id: "java-interview", label: "Java and Spring Boot interview questions", icon: "?", path: "/java/interview" },
  { id: "learning", label: "Progress, revision and backups", icon: "+", path: "/learning" },
  { id: "engineering", label: "Technical case study: this site", icon: "+", path: "/engineering" },
  { id: "dsa", label: "Open the DSA Arcade — 75 playable interview problems", icon: "🕹", path: "/dsa" },
  { id: "dsa-radar", label: "Play Pattern Radar", icon: "📡", path: "/dsa/radar" },
  { id: "dsa-roadmap", label: "DSA: the 8-week roadmap", icon: "🗺", path: "/dsa/learn/roadmap" },
  { id: "dsa-patterns", label: "DSA: the pattern playbook", icon: "🧠", path: "/dsa/learn/patterns" },
  { id: "dsa-bigo", label: "DSA: the Big-O lab", icon: "⚡", path: "/dsa/learn/big-o" },
  { id: "dsa-interview", label: "DSA: the interview playbook", icon: "🎤", path: "/dsa/learn/interview" },
  { id: "java", label: "Open the Backend Arcade — Java, Spring, SQL and Git, playable", icon: "☕", path: "/java" },
  { id: "java-simulator", label: "Java and Spring Boot: guided simulator", icon: "→", path: "/java/simulator" },
  { id: "java-labs", label: "Backend Arcade: hands-on labs", icon: "🧪", path: "/java/labs" },
  { id: "java-this-or-that", label: "Play This or That — Java trade-offs against the clock", icon: "⚖", path: "/java/play/this-or-that" },
  { id: "java-guess-output", label: "Play Guess the Output — tricky Java snippets", icon: "🖨", path: "/java/play/guess-output" },
  { id: "java-revise", label: "Backend Arcade: the revision sheet", icon: "📜", path: "/java/revise" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [scope, setScope] = useState("all");
  const [contentIndex, setContentIndex] = useState(null);
  const [searchError, setSearchError] = useState(false);
  const deferredQuery = useDeferredValue(query);
  const listRef = useRef(null);
  const dialogRef = useRef(null);
  const openerRef = useRef(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const {
    unlock, cycleTheme, setTheme, themes, theme, toggleSound, soundOn,
    setTerminalOpen, setTrophyOpen, setChessOpen, toggleRetro, retro,
  } = useExperience();

  useLockBodyScroll(open);
  useDialogFocus(open, dialogRef, close, openerRef);

  function close() {
    setOpen(false);
    setQuery("");
    setCursor(0);
    setScope("all");
  }

  useEffect(() => {
    if (!open || contentIndex) return undefined;
    let active = true;
    setSearchError(false);
    loadContentSearch().then(index => { if(active) setContentIndex(index); }).catch(() => { if(active) setSearchError(true); });
    return () => { active = false; };
  }, [open, contentIndex]);

  function scrollToId(id) {
    if (pathname !== "/") {
      navigate("/", { state: { scrollTo: id } });
    } else {
      document.getElementById(id)?.scrollIntoView();
    }
    close();
  }

  const commands = useMemo(() => {
    const go = navItems.map((item) => ({
      id: "go-" + item.id,
      label: "Go to " + item.label,
      group: "Navigate",
      icon: "→",
      action: () => scrollToId(item.id),
    }));

    const learn = LEARN.map((item) => ({
      ...item,
      group: "Learn",
      action: () => {
        close();
        navigate(item.path);
      },
    }));

    const actions = [
      {
        id: "terminal",
        label: "Open terminal",
        hint: "`",
        group: "Play",
        icon: "▸",
        action: () => {
          close();
          setTerminalOpen(true);
        },
      },
      {
        id: "chess",
        label: "Play chess puzzles — beginner to advanced",
        group: "Play",
        icon: "♞",
        action: () => {
          close();
          setChessOpen(true);
        },
      },
      {
        id: "secrets",
        label: "Show what is hidden on this site",
        hint: "?",
        group: "Play",
        icon: "🏆",
        action: () => {
          close();
          setTrophyOpen(true);
        },
      },
      {
        id: "retro",
        label: retro ? "Leave 1983" : "Boot the CRT (retro mode)",
        group: "Play",
        icon: "🕹",
        action: () => {
          close();
          toggleRetro();
        },
      },
      {
        id: "sound",
        label: soundOn ? "Turn sound off" : "Turn sound on",
        group: "Settings",
        icon: "🔊",
        action: () => {
          toggleSound();
          close();
        },
      },
      {
        id: "cycle-theme",
        label: "Cycle to the next theme",
        hint: "T",
        group: "Settings",
        icon: "🎨",
        action: () => {
          cycleTheme();
          close();
        },
      },
      ...themes.map((t) => ({
        id: "theme-" + t.id,
        label: "Theme: " + t.label + (theme === t.id ? " (current)" : ""),
        group: "Settings",
        icon: "●",
        swatch: t.swatch,
        action: () => {
          setTheme(t.id);
          close();
        },
      })),
    ];

    const links = [
      profile.social.email && {
        id: "email",
        label: "Email " + profile.name.split(" ")[0],
        group: "Contact",
        icon: "✉",
        action: () => {
          window.location.href = "mailto:" + profile.social.email;
          close();
        },
      },
      profile.resumeRequestUrl && {
        id: "resume",
        label: "Request resume access",
        group: "Contact",
        icon: "📄",
        action: () => {
          window.location.href = profile.resumeRequestUrl;
          close();
        },
      },
      profile.social.github && {
        id: "github",
        label: "Open GitHub",
        group: "Contact",
        icon: "◆",
        action: () => {
          window.open(profile.social.github, "_blank", "noopener");
          close();
        },
      },
      {
        id: "linkedin",
        label: "Open LinkedIn",
        group: "Contact",
        icon: "◆",
        action: () => {
          window.open(profile.social.linkedin, "_blank", "noopener");
          close();
        },
      },
    ].filter(Boolean);

    return [...go, ...learn, ...actions, ...links];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themes, theme, soundOn, retro, cycleTheme, setTheme, toggleSound, toggleRetro, pathname, navigate]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const matchingCommands = commands.filter(c => (scope === "all" || (scope === "page" ? c.path === pathname : c.path?.startsWith("/" + scope))) && (!q || c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)));
    if (!contentIndex) return matchingCommands;
    const documents = q ? searchContent(contentIndex,q,{scope,pathname}) : scope === "all" ? [] : contentIndex.documents.filter(doc => scope === "page" ? doc.href.split(/[?#]/)[0] === pathname : doc.href.startsWith("/"+scope)).slice(0,24);
    const results = documents.map(doc => ({id:"content-"+doc.id,label:doc.title,description:doc.href.startsWith("/java/interview") ? "Java Arcade · Interview question" : doc.href.startsWith("/java") ? "Java Arcade" : doc.href.startsWith("/dsa") ? "DSA Arcade" : "Portfolio",group:doc.href.startsWith("/java/interview") ? "Interview questions" : doc.href.startsWith("/java") ? "Java" : doc.href.startsWith("/dsa") ? "DSA" : "Portfolio",icon:"↗",action:()=>{close();navigate(doc.href);}}));
    return [...results,...matchingCommands];
  }, [commands, deferredQuery, scope, contentIndex, pathname, navigate]);

  /* Group the filtered list while keeping a flat index for the cursor. */
  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach((cmd, i) => {
      if (!map.has(cmd.group)) map.set(cmd.group, []);
      map.get(cmd.group).push({ ...cmd, flatIndex: i });
    });
    return [...map.entries()];
  }, [filtered]);

  useEffect(() => {
    function openSearch() { openerRef.current = document.activeElement; setOpen(true); sfx.open(); unlock("commander"); }
    function onKeyDown(e) {
      const isMeta = e.metaKey || e.ctrlKey;
      if (isMeta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => {
          const next = !v;
          if (next) {
            openerRef.current = document.activeElement;
            sfx.open();
            unlock("commander");
          } else sfx.close();
          return next;
        });
      }
      if (e.key === "Escape") close();
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("portfolio:search", openSearch);
    return () => { window.removeEventListener("keydown", onKeyDown); window.removeEventListener("portfolio:search", openSearch); };
  }, [unlock]);

  useEffect(() => {
    setCursor(0);
  }, [query, scope]);

  function onInputKey(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, Math.max(0,filtered.length - 1)));
      sfx.type();
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
      sfx.type();
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const cmd = filtered[cursor];
      if (cmd) {
        sfx.click();
        cmd.action();
      }
    }
  }

  useEffect(() => {
    const el = listRef.current?.querySelector('[data-index="' + cursor + '"]');
    el?.scrollIntoView?.({ block: "nearest" });
  }, [cursor, filtered]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="cmdk-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            ref={dialogRef}
            className="cmdk"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="overlay-window-bar"><WindowControls title="command palette" onClose={close} /><span>QUICK NAVIGATION</span></div>
            <div className="cmdk__input-wrap">
              <span className="cmdk__prompt" aria-hidden="true">
                ⌘
              </span>
              <input
                autoFocus
                className="cmdk__input"
                placeholder="Search questions, Java topics, DSA problems…"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  sfx.type();
                }}
                onKeyDown={onInputKey}
                aria-label="Search pages, topics and questions"
                spellCheck="false"
              />
              <span className="cmdk__count">{filtered.length}</span>
            </div>

            <div className="cmdk__scopes" role="group" aria-label="Search scope">{[["all","All"],["page","This page"],["java","Java"],["dsa","DSA"]].map(([id,label])=><button key={id} type="button" aria-pressed={scope===id} onClick={()=>setScope(id)}>{label}</button>)}</div>
            {open && !contentIndex && !searchError && <p className="cmdk__status" role="status">Loading search…</p>}
            {searchError && <p className="cmdk__status" role="status">Content search could not load. Close and reopen search to retry. Page shortcuts are still available.</p>}

            <div className="cmdk__list" ref={listRef}>
              {filtered.length === 0 ? (
                <p className="cmdk__empty">
                  No results for “{query}”. Try fewer words or choose All.
                </p>
              ) : (
                grouped.map(([group, items]) => (
                  <div key={group} className="cmdk__group">
                    <span className="cmdk__group-label">{group}</span>
                    <ul>
                      {items.map((cmd) => (
                        <li key={cmd.id}>
                          <button
                            type="button"
                            data-index={cmd.flatIndex}
                            className={"cmdk__item " + (cursor === cmd.flatIndex ? "cmdk__item--on" : "")}
                            onClick={() => {
                              sfx.click();
                              cmd.action();
                            }}
                            onPointerEnter={() => setCursor(cmd.flatIndex)}
                          >
                            <span
                              className="cmdk__icon"
                              style={cmd.swatch ? { color: cmd.swatch } : undefined}
                              aria-hidden="true"
                            >
                              {cmd.icon}
                            </span>
                            <span className="cmdk__label"><span>{cmd.label}</span>{cmd.description && <small>{cmd.description}</small>}</span>
                            {cmd.hint ? <kbd className="cmdk__hint-key">{cmd.hint}</kbd> : null}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>

            <div className="cmdk__hint">
              <span>↑↓ navigate</span>
              <span>↵ run</span>
              <span>esc close</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
