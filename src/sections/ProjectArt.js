function Skyline({lab=false}) {
  return <g>
    <defs>
      <pattern id={lab?"clinic-glass":"tower-glass"} width="16" height="18" patternUnits="userSpaceOnUse">
        <rect x="3" y="3" width="10" height="11" fill="var(--window-light)"/>
      </pattern>
    </defs>
    <g className="city-silhouette">
      {Array.from({length:27},(_,i)=>{
        const y=90+(i*139%65);
        return <g key={i} transform={"translate("+(i*70-610)+" "+y+")"}>
          <path fill={i%2?"#789eac":"#6c8f9f"} d="M0 140V0h63v140Z"/>
          <path fill={lab?"url(#clinic-glass)":"url(#tower-glass)"} d="M0 140V0h63v140Z"/>
        </g>;
      })}
    </g>
    <path d="M-2000 190H2600" stroke="#365465" strokeWidth="12"/>
    <path d="M-2000 194H2600v56H-2000z" fill={lab?"#8bc2c4":"#cb8250"}/>
    <path d="M-2000 235H2600v15H-2000z" fill={lab?"#3d7181":"#794936"}/>
    <ellipse cx="300" cy="211" rx="300" ry="13" fill="#102f4538"/>
  </g>;
}

export function University() {
  return <>
    <defs>
      <pattern id="uni-glass" width="28" height="42" patternUnits="userSpaceOnUse">
        <path d="M6 36V14a8 8 0 0 1 16 0v22Z" fill="var(--arch-glass)"/>
        <path d="M14 6v30M6 18h16" stroke="#fff0cf" strokeWidth="1.5"/>
      </pattern>
    </defs>
    <path d="M-2000 196v-81H-60L55 58l125 71L428 51l112 76 101-62 133 46H2600v85Z" fill="#769e94"/>
    <path d="M-2000 167H2600v83H-2000z" fill="#44816a"/>
    <path d="M250 182h100l160 68H90Z" fill="#e5c7a1"/>
    <g className="uni-facade">
      <path d="M47 98H553v88H47z" fill="#c86e49"/>
      <path d="M47 100H553v83H47z" fill="url(#uni-glass)"/>
      <path d="M38 98H562M47 128H553M47 169H553" stroke="#ffdca9" strokeWidth="6"/>
      <path d="M190 183V85h220v98" fill="#995339"/>
      <path d="M273 184v-46a27 27 0 1 1 54 0v46Z" fill="#183c52"/>
      {[202,230,258,342,370,398].map(x=><g key={x} transform={"translate("+x+" 0)"}>
        <path d="M-8 89h16v94H-8Z" fill="#fff0d2"/><path d="M3 89h5v94H3Z" fill="#dfb985"/>
        <path d="M-11 97h22M-11 178h22" stroke="#f8daaa" strokeWidth="7"/>
      </g>)}
      <path fill="#ffe8c5" d="M163 85l137-61 137 61v9H163Z"/>
      <path fill="#ad583f" d="M192 79l108-47 108 47Z"/>
      <circle cx="300" cy="59" r="12" fill="#fff2d3"/>
      <path d="M293 59h7V49" stroke="#704635" strokeWidth="2" fill="none"/>
      {[0,1,2].map(i=><rect key={i} x={179-i*9} y={182+i*6} width={242+i*18} height="6" fill={i===1?"#cc9a73":"#ffddb1"}/>)}
    </g>
    {[-140,-22,39,145,455,561,622,740].map(x=><g key={x} transform={"translate("+x+" 192)"}>
      <rect x="-5" y="-54" width="10" height="54" fill="#663f2e"/>
      <path d="M0-105Q-58-22 0-23Q58-22 0-105" fill="#14574f"/><path d="M0-105Q-58-22 0-23Z" fill="#349276"/>
    </g>)}
    <path d="M110 183Q300-46 490 183" stroke="#fff" opacity=".7" strokeWidth="2" strokeDasharray="5 7" fill="none"/>
    <g className="moving-prop">
      <rect x="-38" y="-25" width="76" height="50" rx="5" fill="#fff6dd" stroke="#824b25" strokeWidth="2"/>
      <path d="M-37-24L0 6l37-30M-37 23l23-27M37 23L14-4" fill="none" stroke="#d49656" strokeWidth="2"/>
      <circle r="10" fill="#b93f2e"/><path d="M-5 0l4 4 6-8" fill="none" stroke="#fff" strokeWidth="2"/>
    </g>
  </>;
}

export function Office({done}) {
  return <>
    <Skyline/>
    <g transform="translate(36 112)">
      <rect x="13" width="116" height="90" rx="6" fill="#30475c"/>
      <path fill="#fffdf9" d="M28 3v-31h84V3Z"/>
      <rect y="15" width="144" height="55" rx="10" fill="#eaf1ee"/>
      <rect x="17" y="46" width="110" height="17" rx="4" fill="#162d42"/>
      <circle cx="124" cy="30" r="5" fill="#19ab8c"/>
      <path d="M24 56h96l18 28H9Z" fill="#8ca4b0"/>
    </g>
    <g transform="translate(300 73)">
      <path d="M-17 98h34l6 30h-46Z" fill="#556981"/><rect x="-49" y="125" width="98" height="8" rx="4" fill="#27394b"/>
      <rect x="-105" width="210" height="111" rx="8" fill="#162c42"/>
      <rect x="-98" y="7" width="196" height="95" rx="4" fill="#f7fbff"/>
      <path d="M-98 8h49v94h-49z" fill="#27697b"/>
      <circle cx="-73" cy="33" r="12" fill="#74c2c5"/>
      <path d="M-88 57h30M-88 68h20M-88 79h25" stroke="#fff" strokeWidth="3"/>
      {done.map((checked,i)=><g key={i} transform={"translate(-30 "+(26+i*27)+")"}>
        <rect width="12" height="12" rx="2" fill={checked?"#148267":"#cedde4"}/>
        {checked&&<path d="M2 6l3 3 6-7" stroke="white" strokeWidth="2" fill="none"/>}
        <path d="M22 6h84" stroke="#62809a" strokeWidth="5"/>
      </g>)}
    </g>
    <path d="M424 206v-91h55l13 13h68v78Z" fill="#ad5824"/>
    <g className="moving-prop">
      <rect x="-37" y="-46" width="74" height="92" rx="4" fill="#fffdf5" stroke="#9bafbc"/>
      <path d="M-26-32H3" stroke="#297877" strokeWidth="6"/>
      <path d="M-26-17h52M-26-6h44M-26 5h50M-26 16h45" stroke="#7392a1" strokeWidth="3"/>
    </g>
    <path d="M424 206l-7-59h149l-7 59Z" fill="#ffbc49"/>
    <rect x="463" y="165" width="55" height="20" rx="3" fill="#fff3d1"/>
    <text x="490" y="179" fontSize="11" textAnchor="middle" fill="#674320">NOTES</text>
  </>;
}

export function Laboratory({slot,booked}) {
  const minutes = {"09:00":0,"10:30":90,"11:15":135}[slot];
  return <>
    <Skyline lab/>
    <g transform="translate(108 90)" style={slot?{"--minutes":minutes}:undefined}>
      <circle r="51" stroke="#214e65" strokeWidth="7" fill="#f3f8f7"/>
      {Array.from({length:12},(_,i)=><path key={i} d="M0-44v6" transform={"rotate("+i*30+")"} stroke="#244558" strokeWidth="3"/>)}
      <path className="hour-hand" d="M0 0v-23" stroke="#244558" strokeWidth="6"/>
      <path className="minute-hand" d="M0 0v-34" stroke="#de5d47" strokeWidth="4"/>
      <circle r="4" fill="#244558"/>
    </g>
    <g transform="translate(295 115)">
      <path d="M27-36C95-14 77 71 12 78" fill="none" stroke="#315573" strokeWidth="23"/>
      <path d="M27-36C95-14 77 71 12 78" fill="none" stroke="#d8ebee" strokeWidth="12"/>
      <g transform="rotate(26)">
        <rect x="-12" y="-89" width="24" height="119" rx="3" fill="#224663"/>
        <rect x="-20" y="-66" width="40" height="79" rx="5" fill="#f3f6ef"/>
        <rect x="-20" y="-14" width="40" height="12" fill="#1eafa5"/>
      </g>
      <circle cx="40" cy="-16" r="13" fill="#315573"/><circle cx="40" cy="-16" r="6" fill="#74c8be"/>
      <path d="M-65 42h91M-57 84H74" stroke="#173f56" strokeWidth="13" strokeLinecap="round"/>
    </g>
    <g transform="translate(440 63)">
      <rect width="115" height="137" rx="7" fill="#216475"/>
      <rect x="8" y="9" width="99" height="119" rx="3" fill="#fff"/>
      <rect x="31" y="-5" width="53" height="20" rx="6" fill="#a9becb"/>
      <path d="M20 33h54M20 47h74M20 60h60" stroke="#7596a5" strokeWidth="4"/>
      <path d="M20 93h17l6-15 9 28 9-19 8 6h25" stroke="#188783" strokeWidth="3" fill="none"/>
      {booked && <path d="M78 32l7 7 14-19" fill="none" stroke="#138259" strokeWidth="4"/>}
    </g>
    <path d="M-2000 222H2600" stroke="#53728a" strokeWidth="12"/>
    <g className="moving-prop">
      {[-23,0,23].map((x,i)=><g key={x} transform={"translate("+x+" 0)"}>
        <rect x="-8" y="-24" width="16" height="63" rx="8" fill="#e8ffff" stroke="#33667b"/>
        <rect x="-6" y="-3" width="12" height="39" rx="5" fill={["#ea8c40","#c95364","#8a70d2"][i]}/>
        <rect x="-10" y="-29" width="20" height="11" rx="2" fill="#28536e"/>
      </g>)}
      <path d="M-40 9h80M-40 42h80" stroke="#296e75" strokeWidth="9"/>
    </g>
  </>;
}
