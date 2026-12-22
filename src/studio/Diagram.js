import { useEffect, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

const points = [[83,218],[289,217],[195,68],[476,94],[466,323]];
const colors = ["#7bdccc","#bda6ff","#ffc587","#85c6ff","#c4e284"];
const icons = {
  person:"M-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0 M-16 14Q0 0 16 14",
  agent:"M-17 -8H17V10H-17Z M0 -8V-15 M-7 -1V4 M7 -1V4",
  network:"M-13 -9L0 0L13 -9M0 0V13M-17 -9a4 4 0 1 0 8 0a4 4 0 1 0-8 0M9 -9a4 4 0 1 0 8 0a4 4 0 1 0-8 0M-4 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0",
  chip:"M-13 -11H13V11H-13ZM-5 -4H5V4H-5ZM-20 -5H-13M-20 5H-13M20 -5H13M20 5H13",
  code:"M-9 -9L-19 0L-9 9M9 -9L19 0L9 9M4 -12L-4 12",
  data:"M-15 -9Q0 -19 15 -9V8Q0 18 -15 8ZM-15 -9Q0 1 15 -9M-15 0Q0 10 15 0",
  signal:"M-19 0H-9L-4 -12L4 12L9 0H19",
  result:"M-15 0L-5 10L15 -10"
};
const symbols = {
  agent:["person","agent","network","code","data"],
  retrieval:["person","agent","chip","data","network"],
  checkout:["person","code","chip","data","result"],
  events:["code","network","chip","data","result"],
  pairs:["code","signal","chip","data","result"],
  cache:["chip","data","code","data","signal"]
};

export default function Diagram({ scene, step, onPick, visible = true, repeat = true, speed = 1 }) {
  const reduced = useReducedMotion();
  const [hidden,setHidden] = useState(document.hidden);
  useEffect(()=>{
    const sync=()=>setHidden(document.hidden);
    document.addEventListener("visibilitychange",sync);
    return ()=>document.removeEventListener("visibilitychange",sync);
  },[]);
  const nodeIcons = scene.icons || symbols[scene.id];
  const [from,to] = step;
  const links = new Set([...scene.steps,...scene.normal,...scene.alternate].map(([a,b])=>[a,b].sort().join("-")));
  const [x,y] = points[from], [tx,ty] = points[to];
  return <svg data-moving={!hidden&&!reduced&&visible} className="orbit-map" viewBox="0 0 568 420" role={onPick ? "group" : "img"}
    aria-label={scene.nodes[from]+" to "+scene.nodes[to]}>
    {Array.from(links, key=>{
      const [a,b]=key.split("-");
      return <line key={key} x1={points[a][0]} y1={points[a][1]} x2={points[b][0]} y2={points[b][1]} stroke="var(--color-fg-muted)" opacity=".55" strokeWidth="2" strokeDasharray="4 6"/>;
    })}
    <path d={`M${x} ${y}L${tx} ${ty}`} fill="none" stroke={colors[to]} strokeWidth="4"/>
    <g transform={`translate(${(x+tx)/2} ${(y+ty)/2}) rotate(${Math.atan2(ty-y,tx-x)*180/Math.PI})`}>
      <path d="M-5 -7L5 0L-5 7" stroke="var(--color-fg)" strokeWidth="3" fill="none"/>
    </g>
    {!reduced && !hidden && visible && <g key={[from,to,repeat,speed].join("-")}>
      <animateMotion path={`M${x} ${y}L${tx} ${ty}`} rotate="auto" dur={1.65/speed+"s"}
        calcMode="spline" keyTimes="0;1" keySplines=".32 0 .22 1" repeatCount={repeat?"indefinite":"1"} fill="freeze"/>
      <path d="M-31 0H0" stroke={colors[to]} strokeWidth="7" opacity=".35" strokeLinecap="round"/>
      <circle r="13" fill={colors[to]} opacity=".24"/>
      <circle r="7" fill={colors[to]} stroke="#17243d" strokeWidth="2"/>
      <circle r="3" fill="white"/>
    </g>}
    {scene.nodes.map((name,i)=>{
      const active=i===to, color=colors[i];
      return <g key={name} transform={`translate(${points[i].join(" ")})`} className="orbit-device"
        role={onPick?"button":undefined} tabIndex={onPick?0:undefined} aria-label={onPick?"Inspect "+name:undefined}
        onClick={onPick?()=>onPick(i):undefined}
        onKeyDown={onPick?event=>{if(["Enter"," "].includes(event.key)){event.preventDefault();onPick(i);}}:undefined}>
        <ellipse className="orbit-focus" cy="17" rx="72" ry="42" stroke={color} strokeWidth="2" strokeDasharray="5 5" fill="none" opacity={active?1:0}/>
        <ellipse cy="28" rx="53" ry="25" fill="#070d23" opacity=".2"/>
        <g className="flow-body">
        {nodeIcons[i]==="data" ? <g stroke="#18233c" strokeWidth="2.5" fill={color}>
          <path d="M-45 -14V21A45 22 0 0 0 45 21V-14Z"/>
          <path d="M-45 -14V21A45 22 0 0 0 45 21V-14Z" fill="#172844" fillOpacity=".16"/>
          <path d="M-45 9A45 22 0 0 0 45 9M-45 -2A45 22 0 0 0 45 -2" fill="none"/>
          <ellipse cy="-14" rx="45" ry="22"/>
          <ellipse cy="-14" rx="44" ry="21" stroke="none" fill="white" opacity=".3"/>
          <path d={icons.data} transform="translate(0 -14) scale(.85 .72)" fill="none" strokeWidth="3"/>
        </g> : <g stroke="#18233c" strokeWidth="2.4" strokeLinejoin="round" fill={color}>
          <path d="M-54 -10L0 18L54 -10V20L0 49L-54 20Z"/>
          <path d="M0 18L54 -10V20L0 49Z" fill="#172844" fillOpacity=".25"/>
          <path d="M-54 -10L0 -39L54 -10L0 18Z"/>
          <path d="M-54 -10L0 -39L54 -10L0 18Z" fill="white" fillOpacity=".32" stroke="none"/>
          <path d={icons[nodeIcons[i]]} transform="translate(0 -10) scale(1 .8)" strokeWidth="3" strokeLinecap="round" fill="none"/>
          <path d="M-43 6L-19 19M-43 13L-25 23" opacity=".65"/>
          <circle cx="39" cy="12" r="3.4" fill={active?"#fff":"#18233c"}/>
        </g>}
        </g>
        <text y="78" fill="var(--color-fg)" textAnchor="middle" fontSize="20" fontWeight="600" stroke="var(--color-surface)" strokeWidth="6" paintOrder="stroke">{name}</text>
      </g>;
    })}
  </svg>;
}
