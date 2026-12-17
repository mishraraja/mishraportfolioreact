import { useState } from "react";
import "./Derivation.css";

export function Derivation({steps}) {
  const [count,setCount]=useState(steps.length);
  const guided=count<steps.length;
  return <>
    <div className="derive-tools">
      <button type="button" onClick={()=>setCount(0)}>Solve step by step</button>
      {guided && <button type="button" onClick={()=>setCount(steps.length)}>Show full solution</button>}
    </div>
    <ol className="derive-steps" aria-live="polite">
      {steps.map((line,i)=><li key={i} data-hidden={i>=count}>{line}</li>)}
    </ol>
    {guided && <div className="derive-tools">
      <span>{count===0?"What information do you need first?":count===steps.length-1?"Predict the final result.":"Write the next calculation before revealing it."}</span>
      <button type="button" onClick={()=>setCount(count+1)}>Reveal step {count+1} of {steps.length}</button>
    </div>}
  </>;
}

const models={
  cache:{
    question:"What changes when the blocks get larger?",
    label:"Block size in bytes", values:[16,32,64,128,256],
    explain:"Keep a 32-bit address and a 32 KiB, four-way cache. Doubling the block size halves the number of sets. One index bit becomes an offset bit, leaving the tag unchanged.",
    run:b=>{
      const sets=32768/(4*b);
      return [[["Tag",19],["Index",Math.log2(sets)],["Offset",Math.log2(b)]],
        "32,768 ÷ ("+b+" × 4) = "+sets+" sets. The three fields add up to 32 bits."];
    }
  },
  ipv4:{
    question:"How much of an IPv4 address identifies the host?",
    label:"Prefix length",values:[16,20,24,26,28,30],
    explain:"With ordinary subnet addressing, reserve one address for the network and one for broadcast. Each extra prefix bit halves the address count before those two reservations.",
    run:n=>[[["Network",n],["Host",32-n]],"2 raised to "+(32-n)+" gives "+2**(32-n)+" addresses, leaving "+(2**(32-n)-2)+" usable hosts."]
  },
  pipeline:{
    question:"Why do short batches waste pipeline capacity?",
    label:"Instruction count",values:[1,2,4,8,16,32],
    explain:"Assume five balanced stages, one cycle per stage and no stalls. The first instruction finishes after five cycles. Each later instruction adds one cycle. Compare with five cycles per instruction without overlap.",
    run:n=>[[["Fill overhead",4],["Instructions",n]],(n+4)+" cycles with overlap versus "+n*5+" cycles without. Speedup = "+(5*n/(n+4)).toFixed(2)+"×."]
  },
  "virtual-memory":{
    question:"Which bits stay unchanged during translation?",
    label:"Page size in KiB",values:[1,2,4,8,16,64],
    explain:"For a 32-bit byte address, the page table maps the virtual page number to a frame. The offset selects the same byte within either page. Larger pages need fewer entries but can waste more space inside the final page.",
    run:k=>{const bits=Math.log2(k*1024);return [[["Virtual page",32-bits],["Offset",bits]],k*1024+" bytes per page. A flat page table covering the entire address space needs "+2**(32-bits)+" entries."];}
  }
};

export function NumberLab({id}){
  const model=models[id];
  const [index,select]=useState(2);
  if(!model)return null;
  const [parts,result]=model.run(model.values[index]);
  return <section className="number-lab">
    <h3>{model.question}</h3>
    <label>{model.label}
      <select value={index} onChange={event=>select(Number(event.target.value))}>
        {model.values.map((v,i)=><option key={v} value={i}>{v}</option>)}
      </select>
    </label>
    <div className="number-bars" aria-hidden="true">{parts.map(([name,n])=><i key={name} style={{flexGrow:n}}/>)}</div>
    <div aria-live="polite" aria-atomic="true">
      <div className="number-key">{parts.map(([name,n])=><span key={name}>{name} <b>{n}</b></span>)}</div>
      <p>{result}</p>
    </div>
    <p>{model.explain}</p>
  </section>;
}
