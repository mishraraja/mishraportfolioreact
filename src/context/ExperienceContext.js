import { createContext, useCallback, useLayoutEffect, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ACHIEVEMENTS, TOTAL_ACHIEVEMENTS, getAchievement, rankFor } from "../lib/achievements";
import { setSoundEnabled, sfx } from "../lib/sound";
import { MotionPreferenceContext } from "./MotionPreferenceContext";
import themeOptions from "../data/themes.json";

export const THEMES = themeOptions;

const legacyLight = ["forest", "observatory", "solar", "supernova", "ocean"];
const legacyDark = ["cosmos", "deepfield", "cyberpunk", "circuit", "nebula"];
const migrate = id => legacyLight.includes(id) ? "light" : legacyDark.includes(id) ? "dark" : id;
const defaults = { size: "normal", spacing: "normal", contrast: false, readable: false, focus: false, cues: false };
const STORAGE_KEY = "rm.portfolio.state.v1";
export const DEFAULT_THEME = "system";

const ExperienceContext = createContext(null);

function readStored() {
  if (typeof window === "undefined") return {};
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
    // Unchosen defaults follow the current art direction; deliberate palette
    // choices remain unchanged, including the light theme.
    const reading = { ...defaults };
    for (const key of Object.keys(defaults)) {
      const value = saved.reading?.[key];
      if (typeof defaults[key] === "boolean" ? value === true : ["large", "larger"].includes(value)) reading[key] = value;
    }
    saved.theme = migrate(saved.theme);
    const themeChosen = [2, 3].includes(saved.themePreferenceVersion) && saved.themeChosen === true;
    const theme = themeChosen && THEMES.some((item) => item.id === saved.theme) ? saved.theme : DEFAULT_THEME;
    return {
      theme, reading,
      themeChosen,
      soundOn: saved.soundOn === true,
      motionPaused: saved.motionPaused === true,
      unlocked: Array.isArray(saved.unlocked) ? saved.unlocked.filter((id) => getAchievement(id)) : [],
      seenThemes: Array.isArray(saved.seenThemes) ? saved.seenThemes.map(migrate).filter((id) => THEMES.some((item) => item.id === id)) : [theme],
    };
  } catch {
    // Private browsing, blocked storage, corrupted JSON — all non-fatal.
    return {};
  }
}

function writeStored(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — the site still works, it just forgets */
  }
}

export function ExperienceProvider({ children }) {
  const [stored] = useState(readStored);

  const [theme, setThemeState] = useState(stored.theme || DEFAULT_THEME);
  const [themeChosen, setThemeChosen] = useState(Boolean(stored.themeChosen));
  const [reading, setReading] = useState(stored.reading || defaults);
  useEffect(() => {
    for (const [key, value] of Object.entries(reading)) document.documentElement.dataset[key] = value;
  }, [reading]);
  const [soundOn, setSoundOn] = useState(Boolean(stored.soundOn));
  const [motionPaused, setMotionPaused] = useState(Boolean(stored.motionPaused));
  const toggleMotion = useCallback(() => setMotionPaused((value) => !value), []);
  const [retro, setRetro] = useState(false);
  const [unlocked, setUnlocked] = useState(() => new Set(stored.unlocked || []));
  const [seenThemes, setSeenThemes] = useState(() => new Set(stored.seenThemes || [stored.theme || DEFAULT_THEME]));
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [trophyOpen, setTrophyOpen] = useState(false);
  const [chessOpen, setChessOpen] = useState(false);
  const [confettiBurst, setConfettiBurst] = useState(0);



  /* ---------------- persistence ---------------- */
  useEffect(() => {
    writeStored({
      theme,
      themeChosen,
      themePreferenceVersion: 3, reading,
      soundOn,
      motionPaused,
      unlocked: [...unlocked],
      seenThemes: [...seenThemes],
    });
  }, [theme, themeChosen, reading, soundOn, motionPaused, unlocked, seenThemes]);

  useEffect(() => {
    document.documentElement.setAttribute("data-motion", motionPaused ? "paused" : "auto");
  }, [motionPaused]);

  // Keep the requested mode separate from the resolved palette.
  useLayoutEffect(() => {
    const preference = window.matchMedia("(prefers-color-scheme: dark)");
    const root = document.documentElement;
    const apply = () => {
      const palette = theme === "system" ? (preference.matches ? "dark" : "light") : theme;
      root.dataset.mode = theme;
      root.dataset.theme = palette;
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content",
        THEMES.find(item => item.id === palette).background);
    };
    apply();
    if (theme !== "system") return undefined;
    preference.addEventListener("change", apply);
    return () => preference.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-retro", retro ? "on" : "off");
  }, [retro]);

  useEffect(() => {
    setSoundEnabled(soundOn);
  }, [soundOn]);

  /* ---------------- achievements ---------------- */
  const unlock = useCallback(
    (id) => {
      const meta = getAchievement(id);
      if (!meta) return;
      setUnlocked((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);

        // Defer the celebration out of the state updater.
        queueMicrotask(() => {
          // Ordinary scrolling should not cover the work with a celebration.
          // The discovery still counts and remains visible in the trophy case.
          if ((id === "first-contact" || id === "persistent") && next.size !== TOTAL_ACHIEVEMENTS) return;
          sfx.unlock();
          if (next.size === TOTAL_ACHIEVEMENTS) {
            setConfettiBurst((c) => c + 1);
          }
        });

        return next;
      });
    },
    []
  );

  const hasUnlocked = useCallback((id) => unlocked.has(id), [unlocked]);

  const resetProgress = useCallback(() => {
    setUnlocked(new Set());
    setSeenThemes(new Set([theme]));
    setRetro(false);
  }, [theme]);

  /* ---------------- theme switching ---------------- */
  // Mirrors `theme` but advances synchronously, so several presses of T in the
  // same tick step through several themes instead of all reading one stale value.
  const themeRef = useRef(theme);

  const setTheme = useCallback(
    (id) => {
      if (!THEMES.some((item) => item.id === id)) return;
      themeRef.current = id;
      setThemeState(id);
      setThemeChosen(true);
      sfx.click();
      setSeenThemes((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        if (next.size >= THEMES.length) queueMicrotask(() => unlock("chromatic"));
        return next;
      });
    },
    [unlock]
  );

  const cycleTheme = useCallback(() => {
    const i = THEMES.findIndex((t) => t.id === themeRef.current);
    setTheme(THEMES[(i + 1) % THEMES.length].id);
  }, [setTheme]);

  /* ---------------- sound ---------------- */
  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      setSoundEnabled(next);
      if (next) {
        sfx.open();
        queueMicrotask(() => unlock("audiophile"));
      }
      return next;
    });
  }, [unlock]);

  const fireConfetti = useCallback(() => setConfettiBurst((c) => c + 1), []);

  const toggleRetro = useCallback(() => {
    setRetro((r) => {
      const next = !r;
      if (next) {
        sfx.konami();
        queueMicrotask(() => {
          unlock("konami");
          setConfettiBurst((c) => c + 1);
        });
      }
      return next;
    });
  }, [unlock]);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      cycleTheme,
      themes: THEMES, reading, setReading,
      soundOn,
      toggleSound,
      motionPaused,
      toggleMotion,
      retro,
      setRetro,
      toggleRetro,
      unlocked,
      unlockedCount: unlocked.size,
      total: TOTAL_ACHIEVEMENTS,
      rank: rankFor(unlocked.size),
      achievements: ACHIEVEMENTS,
      unlock,
      hasUnlocked,
      resetProgress,
      terminalOpen,
      setTerminalOpen,
      trophyOpen,
      setTrophyOpen,
      chessOpen,
      setChessOpen,
      confettiBurst,
      fireConfetti,
    }),
    [
      theme, setTheme, cycleTheme, reading, soundOn, toggleSound, motionPaused, toggleMotion, retro, toggleRetro, unlocked,
      unlock, hasUnlocked, resetProgress, terminalOpen, trophyOpen, chessOpen,
      confettiBurst, fireConfetti,
    ]
  );

  return (
    <MotionPreferenceContext.Provider value={motionPaused || reading.focus}>
      <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>
    </MotionPreferenceContext.Provider>
  );
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error("useExperience must be used inside <ExperienceProvider>");
  return ctx;
}
