import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { profile } from "../data/profile";
import { Button } from "../components/ui/Button";
import { Reveal } from "../components/ui/Reveal";
import { useMagnetic } from "../hooks/useMagnetic";
import { useExperience } from "../context/ExperienceContext";
import { sfx } from "../lib/sound";
import { usePassage } from "../hooks/usePassage";
import "./Contact.css";

function deliver(el, progress) {
  const path = el.querySelector(".mail-trail");
  path.style.strokeDashoffset = 1 - progress;
  if (!path.getTotalLength) return;
  const pos = path.getPointAtLength(path.getTotalLength() * progress);
  el.querySelector(".envelope").setAttribute("transform", "translate(" + pos.x + " " + pos.y + ")");
}

export function Contact() {
  const trail = usePassage(deliver);
  const { unlock, fireConfetti } = useExperience();
  const [copied, setCopied] = useState(false);
  const primaryRef = useMagnetic(0.28, 70);

  const email = profile.social.email;
  const primaryHref = email ? "mailto:" + email : profile.social.linkedin;
  const primaryLabel = email ? "Send an Email" : "Message on LinkedIn";

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      sfx.success();
      fireConfetti();
      unlock("closer");
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard blocked (insecure context, permissions) — fall back to mail.
      window.location.href = primaryHref;
    }
  }

  return (
    <section id="contact" className="contact section">
      <div className="container contact__inner">
        <svg className="mail-route" viewBox="0 0 440 104" ref={trail} aria-hidden="true">
          <path className="mail-trail" d="M26 66C94 2 178 107 232 54S163 2 196 55S312 105 408 39" stroke="var(--color-accent)" strokeWidth="2" fill="none" pathLength="1" strokeDasharray="1"/>
          <g className="envelope" transform="translate(408 39) rotate(-10)"><rect x="-22" y="-15" width="44" height="30" rx="5" fill="var(--color-accent-strong)"/><path d="M-21-12 0 3 21-12" fill="none" stroke="var(--color-bg)" strokeWidth="2.5"/></g>
        </svg>
        <Reveal>
          <span className="eyebrow">Contact</span>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="contact__headline">
            Have a <span className="text-gradient">Java project?</span>
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="contact__sub text-muted">
            Email me about a backend role, a project, or a question about Java and Spring.
          </p>
        </Reveal>

        {/* The email itself, as a button. One click, nothing to type. */}
        {email ? (
          <Reveal delay={0.2}>
            <button
              type="button"
              className={"contact__email " + (copied ? "contact__email--copied" : "")}
              onClick={copyEmail}
              onPointerEnter={sfx.hover}
              aria-live="polite"
            >
              <span className="contact__email-text">{email}</span>
              <span className="contact__email-action">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={copied ? "done" : "copy"}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                  >
                    {copied ? "Copied" : "Copy"}
                  </motion.span>
                </AnimatePresence>
              </span>
            </button>
          </Reveal>
        ) : null}

        <Reveal delay={0.26} className="contact__cta">
          <span ref={primaryRef} className="contact__magnet">
            <Button
              as="a"
              href={primaryHref}
              variant="primary"
              target={email ? undefined : "_blank"}
              rel="noreferrer"
              onClick={() => {
                sfx.click();
                fireConfetti();
              }}
            >
              {primaryLabel} →
            </Button>
          </span>
          {profile.resumeRequestUrl ? (
            <div className="contact__resume-gate">
              <div className="contact__resume-preview" aria-hidden="true">
                <strong>Raja Mishra</strong><span>Java Backend Developer</span><span>Experience · Skills · Projects</span>
              </div>
              <Button as="a" href={profile.resumeRequestUrl} variant="secondary" onClick={sfx.click}>
                🔒 Request Resume Access
              </Button>
            </div>
          ) : null}
        </Reveal>

      </div>
    </section>
  );
}
