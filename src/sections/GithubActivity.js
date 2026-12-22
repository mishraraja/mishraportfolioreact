import { useScrollStory } from "../hooks/useScrollStory";
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { SectionHeading } from "../components/ui/SectionHeading";
import { Reveal } from "../components/ui/Reveal";
import { useGithubData } from "../hooks/useGithubData";
import { sfx } from "../lib/sound";
import "./GithubActivity.css";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { profile } from "../data/profile";

const activityRequest = `mailto:${profile.social.email}?subject=Request%20GitHub%20activity%20access&body=Hi%20Raja%2C%0A%0AI%27d%20like%20to%20request%20access%20to%20your%20GitHub%20activity%20details.%0A%0AThank%20you.`;

/** Counts up to a value when it scrolls into view. Numbers deserve a moment. */
function CountUp({ value, duration = 1100 }) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (reduced || !inView || typeof value !== "number") return undefined;
    let raf;
    const start = performance.now();

    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      // Ease-out cubic, so the number decelerates into place.
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration, reduced]);

  return <span ref={ref}>{typeof value === "number" ? (reduced ? value : display) : "—"}</span>;
}

function relativeTime(iso) {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 60) return mins + "m ago";
  const hours = Math.round(mins / 60);
  if (hours < 24) return hours + "h ago";
  const days = Math.round(hours / 24);
  if (days < 30) return days + "d ago";
  const months = Math.round(days / 30);
  return months + "mo ago";
}

/**
 * Everything in this section refreshes itself: the stats come live from the
 * GitHub API with a nightly-committed snapshot as the floor, so the page is
 * accurate without anyone editing a data file.
 */
export function GithubActivity() {
  const {ref,step} = useScrollStory(4);
  const { data, status, username } = useGithubData();
  if (!username) return null;

  const totals = data?.totals;
  const user = data?.user;

  return (
    <section id="github" className="gh section">
      <div className="container">
        <div className="proof-hold"><div className="proof-scene" ref={ref} data-step={step}>
        <SectionHeading
          pinned index="07"
          eyebrow="GitHub"
          title="Recent activity"
          description={["All of my public repositories, including forks.","My public repositories, excluding forks and archives.","Stars on those repositories.","People who follow my work on GitHub."][step]}
        />

        <svg className="branch-line" viewBox="0 0 800 100" aria-hidden="true">
          <path d="M0 65H800M100 65C190 65 180 23 260 23H505C615 23 613 65 700 65" stroke="var(--color-border-strong)" strokeWidth="3" fill="none"/>
          <path d="M0 65H100C190 65 180 23 260 23H505C615 23 613 65 700 65H800" stroke="var(--color-accent-strong)" strokeWidth="4" fill="none" pathLength="1" strokeDasharray="1" strokeDashoffset="calc(1 - var(--progress,1))"/>
          {[100,300,500,700].map((x,i)=><circle key={x} cx={x} cy={i===0||i===3?65:23} r={i===step?11:7} stroke="var(--color-accent-strong)" strokeWidth="4" fill={i===step?"var(--color-accent-strong)":"var(--color-bg)"}/>)}
        </svg>
        <div className="gh__stats">
          {[
            { label: "Public repos", value: user?.publicRepos, suffix: "" },
            { label: "Original repos", value: totals?.repos, suffix: "" },
            { label: "Stars earned", value: totals?.stars, suffix: "" },
            { label: "Followers", value: user?.followers, suffix: "" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              className="gh__stat" data-highlight={step===i}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="gh__stat-value">
                <CountUp value={stat.value} />
              </span>
              <span className="gh__stat-label">{stat.label}</span>
            </motion.div>
          ))}
        </div>

        </div></div>
        {/* Language mix */}
        {data?.languages?.length ? (
          <Reveal className="gh__langs">
            <span className="gh__block-label">Languages in public repositories</span>
            <div className="gh__lang-bar">
              {data.languages.map((lang, i) => {
                const total = data.languages.reduce((n, l) => n + l.count, 0);
                return (
                  <motion.span
                    key={lang.name}
                    className="gh__lang-seg"
                    style={{ "--i": i, "--n": Math.max(data.languages.length - 1, 1) }}
                    initial={{ width: 0 }}
                    whileInView={{ width: (lang.count / total) * 100 + "%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: 0.1 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    title={lang.name + ": " + lang.count + " repos"}
                  />
                );
              })}
            </div>
            <ul className="gh__lang-key">
              {data.languages.map((lang, i) => (
                <li key={lang.name} style={{ "--i": i, "--n": Math.max(data.languages.length - 1, 1) }}>
                  <span className="gh__lang-dot" aria-hidden="true" />
                  {lang.name}
                  <span className="text-muted"> {lang.count}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        ) : null}

        {/* Contribution activity is intentionally hidden behind an email request. */}
        <Reveal className="gh__locked">
          <div className="gh__locked-preview" aria-hidden="true">
            <div className="gh__locked-bars"><i /><i /><i /><i /><i /><i /><i /></div>
          </div>
          <div className="gh__locked-content">
            <span className="gh__lock-icon" aria-hidden="true">🔒</span>
            <strong>GitHub activity is locked</strong>
            <span>Send Raja an email to request access.</span>
            <a href={activityRequest} onClick={sfx.click}>Email Raja to request access <span aria-hidden="true">↗</span></a>
          </div>
        </Reveal>

        {/* Latest repositories, straight from the API */}
        {data?.repos?.length ? (
          <div className="gh__repos">
            <span className="gh__block-label">Most recently pushed</span>
            <div className="gh__repo-grid">
              {data.repos.map((repo, i) => (
                <motion.a
                  key={repo.id}
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="gh__repo"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.45, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  onPointerEnter={sfx.hover}
                >
                  <span className="gh__repo-head">
                    <span className="gh__repo-name">{repo.name}</span>
                    <span className="gh__repo-time">{relativeTime(repo.pushedAt)}</span>
                  </span>
                  <span className="gh__repo-desc">
                    {repo.description || (repo.language ? repo.language + " repository" : "Public repository")}
                  </span>
                  <span className="gh__repo-foot">
                    {repo.language ? (
                      <span className="gh__repo-lang">
                        <span className="gh__lang-dot" aria-hidden="true" />
                        {repo.language}
                      </span>
                    ) : null}
                    {repo.stars > 0 ? <span>★ {repo.stars}</span> : null}
                    {repo.forks > 0 ? <span>⑂ {repo.forks}</span> : null}
                  </span>
                </motion.a>
              ))}
            </div>
          </div>
        ) : null}

        <p className="gh__stamp text-muted">
          <span className={"gh__stamp-dot gh__stamp-dot--" + status} aria-hidden="true" />
          {status === "loading"
            ? "Fetching live data from GitHub…"
            : status === "offline"
            ? "GitHub data is unavailable. Please try again later."
            : data?.source === "live"
            ? "Live from the GitHub API, just now."
            : "From the nightly snapshot."}
        </p>
      </div>
    </section>
  );
}
