function Bird({x,y,size,delay}) {
  return <g transform={"translate("+x+" "+y+") scale("+size+")"} style={{"--beat":delay+"s"}}>
    <path d="M-8 1Q-1-4 5-2L10-5 14-4 18-2 12-2Q8 3 2 4L-8 3 -16 7 -13 2 -18-1Z"/>
    <path className="wing rear" d="M-5 2Q1-12 15-16L32-26 26-18 29-19 17-10 8 1Z"/>
    <path className="wing" d="M5 2Q-5-14-19-15L-39-25 -30-15 -34-16 -23-9 -27-9 -10-2 -5 3Z"/>
  </g>;
}

export function Sky() {
  return <div className="scene-sky" aria-hidden="true">
    <div className="night-stars" />
    <div className="sun-disc" />
    <div className="moon-disc" />
    <svg className="sky-birds" viewBox="0 0 230 90" fill="#294454">
      <Bird x={42} y={49} size={.77} delay={-.45}/>
      <Bird x={125} y={31} size={1} delay={0}/>
      <Bird x={197} y={59} size={.6} delay={-.85}/>
    </svg>
  </div>;
}
