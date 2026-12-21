export function Sky() {
  return <div className="scene-sky" aria-hidden="true">
    <div className="night-stars" />
    <div className="sun-disc" />
    <div className="moon-disc" />
    <svg className="sky-birds" viewBox="0 0 150 60" fill="none" stroke="#314f62" strokeWidth="3" strokeLinecap="round">
      <path d="M5 36q11-3 19 7 4-12 17-14M52 14q14-1 22 11 6-14 21-16M108 34q9-1 15 8 5-9 16-10"/>
    </svg>
  </div>;
}
