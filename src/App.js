import { useDeferredValue, useEffect, useState, lazy, Suspense } from "react";
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { ExperienceProvider, useExperience } from "./context/ExperienceContext";
import { Loader } from "./components/Loader";
import { Navbar } from "./components/Navbar";
import ChatLauncher from "./chat/ChatLauncher";
import { Footer } from "./components/Footer";
import { CommandPalette } from "./components/CommandPalette";
import { CosmicBackground } from "./components/background/CosmicBackground";
import { SolarSceneProvider } from "./context/SolarSceneContext";
import { Confetti } from "./components/fx/Confetti";
import { sfx } from "./lib/sound";
import { IdleNudge } from "./components/easter/IdleNudge";
import { Hero, Walkthrough } from "./sections/Hero";
import LearningSync, { LearningHistory } from "./learning/LearningSync";
import { MissionControl } from "./sections/MissionControl";
import { About } from "./sections/About";
import { Experience } from "./sections/Experience";
import { Projects } from "./sections/Projects";
import { ArcadeTeaser } from "./sections/Arcade";
import { Skills } from "./sections/Skills";
import { DeferredSection } from "./components/ui/DeferredSection";
import { useReducedMotion } from "./hooks/useReducedMotion";
import { Contact } from "./sections/Contact";
import { NotFound } from "./sections/NotFound";
import { useKonami, useTypedWord } from "./hooks/useKonami";
import { installConsoleEgg } from "./lib/consoleEgg";
import { CANONICAL_SITE_URL } from "../scripts/site-config.mjs";
import "./styles/tokens.css";
import "./styles/themes.css";
import "./styles/base.css";
import "./styles/interface.css";
import "./styles/reading.css";
import "./styles/appearance.css";
import "./styles/shell.css";

const Terminal = lazy(() => import("./components/easter/Terminal").then(m => ({ default: m.Terminal })));
const TrophyCase = lazy(() => import("./components/TrophyCase").then((m) => ({ default: m.TrophyCase })));
const ChessPuzzle = lazy(() => import("./components/easter/ChessPuzzle").then((m) => ({ default: m.ChessPuzzle })));
const ApiConsole = lazy(() => import("./sections/ApiConsole").then((m) => ({ default: m.ApiStory })));

const GithubActivity = lazy(() =>
  import("./sections/GithubActivity").then((m) => ({ default: m.GithubActivity }))
);

// The arcade is a whole app of its own — 75 problems and their animations —
// so it only downloads when someone actually opens it.
const DsaArcade = lazy(() => import("./dsa/DsaArcade"));

// The Backend Arcade — Java, Spring, SQL, testing and Git as cards, labs and
// games — loads the same way.
const SimulatorRoute = lazy(() => import("./java/simulator/Simulator"));
const JavaArcade = lazy(() => import("./java/JavaArcade"));
const Studio = lazy(() => import("./studio/Studio"));
const StudyPage = lazy(() => import("./learning/study/StudyPage"));
const Learning = lazy(() => import("./learning/Learning"));
const Engineering = lazy(() => import("./learning/Engineering"));
const GateArcade = lazy(() => import("./gate/GateArcade"));

function Home() {
  const location = useLocation();
  // Give the interactive opening scene its own first paint. Deep links need
  // their target in the first commit, before the scroll effect runs.
  const deferred = useDeferredValue(true, false);
  const showSections = deferred || Boolean(location.hash || location.state?.scrollTo);

  // A native anchor can land before the API and GitHub panels finish loading.
  // Keep its destination aligned only until the visitor takes control.
  useEffect(() => {
    if (!window.ResizeObserver) return;
    let observer, timer;
    const inputs = ["wheel", "touchstart", "pointerdown", "keydown"];
    function stop() {
      observer?.disconnect();
      clearTimeout(timer);
      inputs.forEach(type => window.removeEventListener(type, stop));
    }
    function follow() {
      stop();
      const id = window.location.hash.slice(1) || location.state?.scrollTo;
      if (id !== "contact" && id !== "github") return;
      const offset = () => document.getElementById(id)?.getBoundingClientRect().top + window.scrollY;
      let previous = offset();
      observer = new ResizeObserver(() => {
        const next = offset();
        if (Math.abs(next - previous) > 2) document.getElementById(id)?.scrollIntoView();
        previous = next;
      });
      observer.observe(document.body);
      inputs.forEach(type => window.addEventListener(type, stop, { passive: true }));
      timer = setTimeout(stop, 6000);
    }
    follow();
    window.addEventListener("hashchange", follow);
    return () => { stop(); window.removeEventListener("hashchange", follow); };
  }, [location.key, location.state]);

  // Deep links mount their target immediately. Rendering deferred sections later
  // must not reset a scroll or planet selection made during the first paint.
  useEffect(() => {
    const target = window.location.hash.slice(1) || location.hash.slice(1) || location.state?.scrollTo;
    if (!target) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return;
    }
    const element = document.getElementById(target);
    const disclosure = element?.closest("details");
    if (disclosure) disclosure.open = true;
    element?.scrollIntoView();
  }, [location.key, location.state, location.hash]);

  return (
    <>
      <Hero />
      {showSections && <>
      <About />
      <Experience />
      <Projects />
      <Walkthrough />
      <ArcadeTeaser />
      <Skills />
      <details className="optional-exploration container"><summary>More practice: backend demo and coding questions</summary><MissionControl /></details>
      <DeferredSection id="api" label="API console"><ApiConsole /></DeferredSection>
      <DeferredSection id="github" label="GitHub activity">
        <GithubActivity />
      </DeferredSection>
      <Contact />
      </>}
    </>
  );
}

/** A new page starts at its top, unless the link asked for a particular section. */
function ScrollOnRouteChange() {
  const { pathname, state, hash } = useLocation();

  useEffect(() => {
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    const url = new URL(pathname, CANONICAL_SITE_URL).href;
    canonical.href = url;
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", url);
    if (pathname === "/" || state?.scrollTo || hash) return;
    // Instant, not smooth: the new page shouldn't visibly scroll up through itself.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    // Only a change of page should reset the scroll, not a change of state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}

/**
 * Everything that listens globally lives here: the keyboard shortcuts, the
 * Konami code, the typed-word triggers and the console greeting. Keeping them
 * in one component means one mount, one teardown, no duplicate listeners.
 */
function GlobalInteractions() {
  const {
    toggleRetro, cycleTheme, setTerminalOpen, setChessOpen, setTrophyOpen, unlock,
  } = useExperience();

  useKonami(toggleRetro);
  useTypedWord("chess", () => setChessOpen(true));
  useTypedWord("hire", () => {
    document.getElementById("contact")?.scrollIntoView();
  });

  useEffect(() => {
    installConsoleEgg(unlock);
  }, [unlock]);

  useEffect(() => {
    function onKey(e) {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      // Single letters are reserved for the typed-word eggs ("chess", "hire"),
      // so only keys that cannot appear inside those words get a shortcut.
      const key = e.key.toLowerCase();
      if (key === "`") {
        e.preventDefault();
        setTerminalOpen(true);
        sfx.open();
      }
      if (key === "t") {
        e.preventDefault();
        cycleTheme();
      }
      if (key === "?") {
        e.preventDefault();
        setTrophyOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cycleTheme, setTerminalOpen, setTrophyOpen]);

  return null;
}

// Keep the terminal mounted after its first use so minimising preserves history.
function OptionalTools() {
  const { chessOpen, trophyOpen, terminalOpen } = useExperience();
  const [usedTerminal, setUsedTerminal] = useState(false);
  useEffect(() => { if (terminalOpen) setUsedTerminal(true); }, [terminalOpen]);
  return <>
    <Suspense fallback={null}>{(terminalOpen || usedTerminal) && <Terminal />}</Suspense>
    <Suspense fallback={null}>
      {chessOpen && <ChessPuzzle />}
      {trophyOpen && <TrophyCase />}
    </Suspense>
  </>;
}

function Intro() {
  const [loading, setLoading] = useState(() =>
    typeof window === "undefined" || new URLSearchParams(window.location.search).get("skipIntro") !== "1"
  );

  useEffect(() => {
    if (!loading) return undefined;
    const timer = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(timer);
  }, [loading]);
  return loading && <Loader visible />;
}

function Shell() {
  const reduced = useReducedMotion();

  return (
    <MotionConfig reducedMotion={reduced ? "always" : "user"}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Intro />

      {/* The sky everything sits in */}
      <CosmicBackground />

      {/* Chrome */}
      <Navbar />

      {/* Overlays */}
      <CommandPalette />
      <OptionalTools />
      <IdleNudge />
      <Confetti />
      <GlobalInteractions />
      <ScrollOnRouteChange />

      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/studio" element={<Navigate replace to="/java"/>}/>
          {["studio/:lesson","java/visual/:lesson","gate/visual/:lesson","dsa/visual/:lesson"].map(path=><Route key={path} path={"/"+path} element={<Suspense fallback={<div role="status">Opening walkthrough…</div>}><Studio/><LearningHistory/></Suspense>}/>)}
          <Route path="/learning/:slug" element={<Suspense fallback={<div className="section" role="status">Loading study tools...</div>}><StudyPage /></Suspense>} />
          <Route path="/learning" element={<Suspense fallback={<div className="section" role="status">Loading learning tools…</div>}><Learning /></Suspense>} />
          <Route path="/engineering" element={<Suspense fallback={<div className="section" role="status">Loading case study…</div>}><Engineering /></Suspense>} />
          <Route path="/java/simulator" element={<Suspense fallback={<div className="section" style={{ minHeight: "100vh" }} aria-busy="true" role="status">Loading simulator...</div>}><SimulatorRoute /><LearningHistory /></Suspense>} />
          <Route path="/java-project-guide" element={<Navigate to="/java/guide" replace />} />
          <Route path="/gate/*" element={<Suspense fallback={<div className="section" role="status">Loading GATE CS learning tools…</div>}><GateArcade /><LearningHistory /></Suspense>} />
          <Route
            path="/dsa/*"
            element={
              <Suspense fallback={<div className="section" style={{ minHeight: "100vh" }} aria-busy="true" role="status">Loading lessons…</div>}>
                <DsaArcade /><LearningHistory />
              </Suspense>
            }
          />
          <Route
            path="/java/*"
            element={
              <Suspense fallback={<div className="section" style={{ minHeight: "100vh" }} aria-busy="true" role="status">Loading lessons…</div>}>
                <JavaArcade /><LearningHistory />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
      <ChatLauncher />
    </MotionConfig>
  );
}

function App() {
  return (
    <ExperienceProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <LearningSync /><SolarSceneProvider><Shell /></SolarSceneProvider>
      </Router>
    </ExperienceProvider>
  );
}

export default App;
