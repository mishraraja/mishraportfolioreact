import "./WalkDrawing.css";

const routes = {
  career: ["clinic","desktop","campus"],
  tools: ["form","server","mail"],
  lessons: ["server","tree","exam"],
  api: ["person","code","folder"]
};

function Building({clinic}) {
  return <g>
    <path d="M-57 0v-65L0-92 57-65V0L0 27Z" fill="#5298b7"/>
    <path d="M-57-65 0-38V27L-57 0Z" fill="#bce2e6"/>
    <path d="M-61-66 0-96 61-66 0-36Z" fill="#e2f6f4" stroke="#468399" strokeWidth="2"/>
    {[0,1,2].map(n=><g key={n} transform={"translate(0 "+(n*16)+")"}>
      <path d="M9-32 49-51" stroke="#123755" strokeWidth="9"/>
      <path d="M-49-51 -10-32" stroke="#407999" strokeWidth="9"/>
    </g>)}
    {clinic ? <path d="M-20-66H20M0-77V-55" stroke="#e15848" strokeWidth="9"/> :
      <g><path d="M-32-63 -32-97 0-111 32-97V-63L0-49Z" fill="#1c506e"/>
        <path d="M-37-98 0-121 37-98 0-80Z" fill="#ee9259"/>
        <circle cx="-16" cy="-76" r="8" fill="#ffdc8d"/>
        <path d="M-16-82v6l4 2" fill="none" stroke="#284664" strokeWidth="2"/></g>}
    <path d="M-35 10V-12L-20-5V17Z" fill="#164763"/>
  </g>;
}

function Model({type}) {
  if(type==="clinic"||type==="campus")return <Building clinic={type==="clinic"}/>;
  if(type==="exam")return <g transform="skewY(-12)">
    <rect x="-43" y="-96" width="86" height="104" rx="6" fill="#216475"/>
    <rect x="-36" y="-88" width="72" height="88" rx="3" fill="#f1faf9"/>
    <rect x="-18" y="-102" width="36" height="15" rx="3" fill="#ffbb54"/>
    {[-68,-43,-18].map((y,i)=><g key={y} transform={"translate(-23 "+y+")"}>
      <circle r="6" stroke="#206378" strokeWidth="2" fill={i===1?"#249984":"none"}/>
      <path d="M13 0H46" stroke="#4e6e87" strokeWidth="5"/>
    </g>)}
  </g>;
  if(type==="server")return [0,1,2].map(i=><g key={i} transform={"translate(0 "+(-i*26)+")"}>
    <path d="M-56-20 0 8 56-20V-1L0 27 -56-1Z" fill="#123750" stroke="#66bcca" strokeWidth="2"/>
    <path d="M-56-20 0-48 56-20 0 8Z" fill="#488ca9" stroke="#80d9df" strokeWidth="2"/>
    <path d="M-45-6 -19 7" stroke="#71eed8" strokeWidth="4"/><circle cx="40" cy="-2" r="3" fill="#ffbe58"/>
  </g>);
  if(type==="tree")return <g stroke="#289fa8" strokeWidth="5">
    <path d="M-53-7 -32-43 0-86 32-43 53-7M-32-43 -13-7M32-43 13-7" fill="none"/>
    {[[0,-86],[-32,-43],[32,-43],[-53,-7],[-13,-7],[13,-7],[53,-7]].map(([x,y],i)=>
      <circle key={i} cx={x} cy={y} r="11" fill={i===0?"#ffd166":"#123352"}/>)}
  </g>;
  if(type==="mail"||type==="folder")return <g transform="skewY(-12)">
    <path d="M-51 1V-70H-6L4-57H51V1Z" fill="#c57626"/>
    <path d="M-38-10V-82H38V-10" fill="#e0f7f7" stroke="#2d7791" strokeWidth="3"/>
    <path d="M-26-69H13M-26-58H25" stroke="#448097" strokeWidth="5"/>
    <path d="M-51 1 -58-49H58L51 1Z" fill="#ffc257"/>
    {type==="mail"&&<path d="M-58-49 0-17 58-49" fill="#ffda83" stroke="#a6581e" strokeWidth="3"/>}
  </g>;
  return <g transform="skewY(13)">
    <path d="M-24 8H24M0 7V-15" stroke="#3e7892" strokeWidth="10"/>
    <rect x="-57" y="-89" width="114" height="78" rx="8" fill="#10314c" stroke="#509db7" strokeWidth="5"/>
    {type==="person" ? <g fill="#79e1ce"><circle cy="-63" r="13"/><path d="M-25-26Q0-64 25-26Z"/></g> :
      type==="code" ? <path d="M-23-66 -40-50 -23-34M22-66 40-50 22-34M8-72 -8-28" stroke="#67efdb" strokeWidth="6" fill="none"/> :
      [0,1,2].map(i=><g key={i} transform={"translate(-37 "+(-70+i*20)+")"}>
        <rect x="-5" y="-5" width="11" height="11" rx="2" fill={i===1?"#ffc25e":"#5ce7cf"}/>
        <path d={"M14 0h"+[53,39,46][i]} stroke="#b1dceb" strokeWidth="6"/>
      </g>)}
  </g>;
}

function Envelope() {
  return <svg viewBox="0 0 560 112">
    <path d="M22 88C130 82 162 0 261 52S387 106 532 19" stroke="currentColor" strokeDasharray="5 7" opacity=".45" fill="none" strokeWidth="2"/>
    <g className="letter">
      <path d="M-36-16 38-5 -18 22 -13 1Z" fill="#218cab"/>
      <path d="M-36-16 38-5 -10-5Z" fill="#94e2eb"/>
      <path d="M-10-5 -18 22 2 6 38-5Z" fill="#195386"/>
      <path d="M-10-5 38-5 -5 12Z" fill="#55bec9"/>
    </g>
  </svg>;
}

export default function WalkDrawing({kind,step}) {
  if(kind==="contact")return <Envelope/>;
  const route="M95 207 300 152 505 207";
  return <svg viewBox="0 0 600 290">
    <g className="walk-camera">
      <g fill="none" stroke="currentColor" opacity=".14">
        {Array.from({length:24},(_,i)=><path key={i} d={"M"+(i*52-600)+" 0l1090 294m-1090 0L"+(i*52+490)+" 0"}/>)}
      </g>
      <path d={route} stroke="#15334d" strokeWidth="19" fill="none"/>
      <path d={route} stroke="#5787a4" strokeWidth="4" fill="none"/>
      <path d={route} pathLength="1" stroke="#46dfcb" strokeDasharray="1" strokeDashoffset="var(--draw,0)" strokeWidth="5" fill="none"/>
      {routes[kind].map((type,i)=><g key={type} transform={"translate("+(95+i*205)+" "+(i===1?152:207)+")"}>
        <path d="M-81 0 0 38 81 0V14L0 52 -81 14Z" fill="#12324d" stroke="#588ba5" strokeWidth="2"/>
        <path d="M-81 0 0-38 81 0 0 38Z" fill={step===i?"#1c707c":"#284b64"} stroke={step===i?"#4ce7ca":"#69a7bc"} strokeWidth="3"/>
        <g className="walk-model" data-active={step===i}><Model type={type}/></g>
      </g>)}
      <g className="route-light">
        <circle r="19" fill="#ffb944" opacity=".22"/><circle r="10" stroke="#b86b10" strokeWidth="2" fill="#ffbf4f"/><circle r="5" fill="#fff9df"/>
      </g>
    </g>
  </svg>;
}
