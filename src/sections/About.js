import { profile } from "../data/profile";
import { Reveal } from "../components/ui/Reveal";
import { EngineeringAtlas } from "../components/orbital/EngineeringAtlas";
import { useExperience } from "../context/ExperienceContext";
import { usePassage } from "../hooks/usePassage";
import "./About.css";

// A knight's route from b1 to h7, shown as the reader moves past About.
const squares = [[1,7],[2,5],[4,4],[5,2],[7,1]];
function moveKnight(el, progress) {
  const move = progress * (squares.length - 1);
  const i = Math.min(Math.floor(move), squares.length - 2);
  const t = move - i;
  const [x, y] = squares[i].map((v, axis) => 20 + 40 * (v + (squares[i+1][axis] - v) * t));
  el.querySelector(".knight").setAttribute("transform", "translate(" + x + " " + (y - 7 * Math.sin(Math.PI * t)) + ")");
  el.querySelector(".knight-path").style.strokeDashoffset = 1 - progress;
}

function ChessRoute() {
  const board = usePassage(moveKnight);
  const { setChessOpen } = useExperience();
  return <button className="board-launch" type="button" onClick={() => setChessOpen(true)}>
    <svg className="about-board" ref={board} viewBox="-8 -8 336 336" aria-hidden="true">
    <defs><pattern id="board-tile" width="80" height="80" patternUnits="userSpaceOnUse">
      <rect width="80" height="80" fill="var(--color-surface)" />
      <path d="M40 0h40v40H40zM0 40h40v40H0z" fill="var(--color-accent-soft)" />
    </pattern></defs>
    <rect width="320" height="320" rx="12" fill="url(#board-tile)" stroke="var(--color-border-strong)"/>
    <polyline className="knight-path" points="60,300 100,220 180,180 220,100 300,60" pathLength="1" strokeDasharray="1" fill="none" stroke="var(--color-accent)" strokeWidth="2"/>
    {squares.map(([x,y])=><circle key={x} cx={x*40+20} cy={y*40+20} r="5" fill="var(--color-accent)"/>)}
    <g className="knight" transform="translate(60 300)">
      <circle r="19" fill="var(--color-accent-strong)"/>
      <path fill="var(--color-bg)" d="M-11 13h22v-4H-11zM-8 7c0-7 10-8 7-14l-6 6-5-3 7-9v-3l5 3Q10-11 9 7Z"/>
      <circle cx="-5" cy="-9" r="1.4" fill="var(--color-accent-strong)"/>
    </g>
    </svg>
    <span>Play a chess puzzle <span aria-hidden="true">{"\u2197"}</span></span>
  </button>;
}

export function About() {
  return (
    <section id="about" className="about section">
      <div className="container about__grid">
        <Reveal as="div" className="about__label-col">
          <span className="eyebrow">
            <span className="section-heading__index">01</span>About
          </span>
          <ChessRoute />
        </Reveal>

        <div className="about__content-col">
          <Reveal>
            <h2 className="about__statement">I like knowing what happens after a click.</h2>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="about__body text-muted">{profile.bio[0]}</p>
            <p className="about__body text-muted">{profile.bio[1]}</p>
          </Reveal>

          <details className="optional-exploration"><summary>Explore how my engineering skills connect</summary><EngineeringAtlas /></details>

          <Reveal delay={0.15} className="about__hobbies">
            <span className="about__hobbies-label text-muted">Outside of engineering</span>
            <p>When I'm away from my laptop, I like reading, travelling and playing chess.</p>
          </Reveal>

          {profile.education ? (
            <Reveal delay={0.2} className="about__hobbies">
              <span className="about__hobbies-label text-muted">Education</span>
              <p>
                {profile.education.degree}{" "}
                <span className="text-muted">· {profile.education.period}</span>
              </p>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
