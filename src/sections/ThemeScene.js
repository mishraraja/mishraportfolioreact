export function Landscape() {
  return <svg className="journey-landscape" viewBox="0 0 560 400" aria-hidden="true">
    <defs><linearGradient id="mist" x2="0" y2="1"><stop stopColor="#ecd6ac"/><stop offset="1" stopColor="#faf6e7"/></linearGradient>
      <path id="pine" d="M0 0l-6 13 3-1-7 12 6-2-9 14 11-3v8h4v-8l11 3-9-14 6 2-7-12 3 1Z" /></defs>
    <rect x="30" y="15" width="500" height="350" rx="170" fill="url(#mist)"/>
    <circle cx="371" cy="119" r="65" fill="#db784d"/>
    <g className="mist" fill="none" stroke="#fff8e9" strokeWidth="7" strokeLinecap="round"><path d="M267 128h93m-47 13h102m14-61h76M81 110h111"/></g>
    <path fill="#99aca0" d="M20 250L159 153l27 11 90-83 124 125 66-47 79 98v64H20Z"/>
    <path fill="#fff9eb" d="M219 134l57-53 63 64-45-24 7 23-30-35-24 27 7-17Z"/>
    <path fill="#638479" d="M8 215q92-64 228 43Q358 151 539 226v89H8Z"/>
    <path fill="#c5d6c9" d="M60 261h475l-67 89H88Z"/>
    <path fill="#fff7df" d="M298 275h133l-85 5 50 10-93 5 67-7ZM183 307h128l-90 6Z"/>
    {[...Array(30)].map((_,i)=><use key={i} href="#pine" fill="#234d43" transform={'translate('+(i<16?i*10:375+(i-16)*12)+' '+(213+Math.sin(i*9)*25+(i<16?i:30-i)*5)+') scale('+(1+i%3*.45)+')'}/>)}
    <path fill="#234d43" d="M0 238q91 15 206 97l84 23q145-41 270-117v111Q297 444 0 337Z"/>
    {[0,1,2].map(i=><path className="leaf" key={i} style={{animationDelay:-i*3+"s"}} fill="#b54c26" d={`M${100+145*i} 65q21-9 21-23-27 8-21 23`}/>)}
  </svg>;
}
