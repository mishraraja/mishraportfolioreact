import "./Flight.css";

// A side view keeps the body level as the two wings bank at the shoulder.
function Bird({x,y,size,delay}) {
  return <g transform={"translate("+x+" "+y+") scale("+size+")"} style={{"--beat":delay+"s"}}>
    <g className="glider">
      <path className="wing far-wing" d="M-3 2Q0-11 12-17L26-22Q24-16 14-12L5 1Z"/>
      <path d="M-21-2L-10-1Q-4-4 4-2L11-5Q15-6 17-3L22-2 16-1Q12 4 1 4L-10 2-21 6-17 2Z"/>
      <path className="wing near-wing" d="M6 1Q-3-13-11-15L-33-23Q-32-20-24-16L-30-17Q-27-13-20-12L-23-11Q-18-8-14-8L-5 2Z"/>
    </g>
  </g>;
}

export function Sky() {
  return <div className="scene-sky" aria-hidden="true">
    <div className="night-stars" />
    <div className="sun-disc" />
    <div className="moon-disc" />
    <svg className="sky-birds" viewBox="0 0 240 96" fill="#223d51">
      <Bird x={42} y={61} size={.72} delay={-.45}/>
      <Bird x={127} y={40} size={1} delay={0}/>
      <Bird x={210} y={62} size={.58} delay={-1.1}/>
    </svg>
  </div>;
}
