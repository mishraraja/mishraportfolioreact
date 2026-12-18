const titles = {
  observatory: "The backend stack", cyberpunk: "Developer workspace",
  deepfield: "Request architecture", forest: "A quiet place to learn",
};

function Landscape() {
  return <>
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
  </>;
}

function Diagram() {
  return <>
    <g stroke="currentColor" fill="none" strokeWidth="2">
      <path strokeDasharray="3 6" d="M25 45h510v305H25Z"/>
      <path className="trace-flow" d="M143 195h74m126 0h32v-87h45m-45 87v87h45"/>
      <path d="M208 187l9 8-9 8m203-103 9 8-9 8m0 158 9 8-9 8"/>
    </g>
    {[[90,195,"Client"],[280,195,"Spring Boot"],[465,108,"Postgres"],[465,282,"Kafka"]].map(([x,y,name],i)=><g key={name} transform={`translate(${x} ${y})`}>
      <rect x={i===1?-63:-53} y="-39" width={i===1?126:106} height="78" fill="#10253b" stroke="currentColor" strokeWidth="2"/>
      <text y="-14" fontSize="12">0{i+1}</text><text fill="white" y="13">{name}</text>
    </g>)}
    <text x="178" y="184" fontSize="12">HTTP</text>
  </>;
}

function Tiles() {
  return [["Java","Language"],["Spring Boot","Framework"],["Kafka","Events"],["PostgreSQL","Storage"]].map(([name,role],i)=>
    <g key={name} transform={`translate(${i%2?290:42} ${i<2?28:205})`}>
      <rect width="228" height="157" rx="28" fill={["#242f54","#fff","#fff","#e2e6fe"][i]}/>
      <g fill={["#acc7ff","#34885a","#ea8b40","#5352bc"][i]}>
        {[0,1,2].map(j=><rect key={j} x={87+j*20} width="14" rx="7" y={19+Math.abs(i-j)*6} height={45-Math.abs(i-j)*8}/>)}
      </g>
      <g fill={i?"#1c2544":"#fff"}><text fontSize="23" fontWeight="600" x="114" y="103">{name}</text><text fontSize="15" x="114" y="129">{role}</text></g>
    </g>);
}

export function ThemeScene({ theme }) {
  if (!titles[theme]) return null;
  if (theme === "cyberpunk") return <div className="workspace-art">
    <div><i/> <i/> <i/>&ensp; OrderController.java</div>
    <pre><b>@RestController</b>{"\n"}public class OrderController {"{"}{"\n\n"}  <b>@GetMapping("/orders")</b>{"\n"}  List&lt;Order&gt; list() {"{"}{"\n"}    return orders.findAll();{"\n"}  {"}"}{"\n"}{"}"}</pre>
    <code>$ curl localhost:8080/orders<br/><b>200 OK</b>&ensp;▍</code>
  </div>;
  return <svg className="theme-scene" viewBox="0 0 560 400" textAnchor="middle" fill="currentColor">
    {theme === "forest" ? <Landscape /> : theme === "deepfield" ? <Diagram /> : <Tiles />}
  </svg>;
}

export const sceneTitle = theme => titles[theme] || "The technology universe";
