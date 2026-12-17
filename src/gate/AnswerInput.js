import { useState } from "react";
import { isValidNumber } from "./questions";

export default function AnswerInput({ question:q, value, onChange, disabled=false, exam=false }) {
  const [keyboard,setKeyboard]=useState(false);
  if(q.type==="NAT") {
    const number=typeof value==="string"?value:"";
    function key(key) {
      if(key==="Backspace")onChange(number.slice(0,-1));
      else if(key==="Clear")onChange("");
      else if(key==="±")onChange(number.startsWith("-")?number.slice(1):`-${number}`);
      else if(number.length<50 && (key!=="."||!number.includes(".")))onChange(number+key);
    }
    return <div className="gate-nat-entry"><label className="gate-nat">Numerical answer<input aria-label={`Numerical answer for question ${q.number}`} type="text" inputMode="decimal" autoComplete="off" maxLength={50} readOnly={exam&&!keyboard} value={number} onChange={e=>onChange(e.target.value)} disabled={disabled}/><small>{exam?"Enter a signed decimal using the keypad, then save your response.":"Use a decimal or scientific notation, for example −2.5 or 1e3. No units or fractions."}</small>{number&&!isValidNumber(number)&&<span role="status" className="gate-error">Enter a valid number. Use a decimal point for non-integers.</span>}</label>{exam&&<><div className="gate-numeric-keypad" role="group" aria-label="Numerical answer keypad">{["7","8","9","4","5","6","1","2","3","±","0","."].map(k=><button type="button" key={k} disabled={disabled} onClick={()=>key(k)} aria-label={k==="±"?"Change answer sign":k==="."?"Decimal point":`Enter ${k}`}>{k}</button>)}<button type="button" disabled={disabled} onClick={()=>key("Backspace")}>Backspace</button><button type="button" disabled={disabled} onClick={()=>key("Clear")}>Clear entry</button></div><label className="gate-keyboard-choice"><input type="checkbox" checked={keyboard} onChange={e=>setKeyboard(e.target.checked)} disabled={disabled}/> Enable keyboard entry for accessibility</label></>}</div>;
  }
  return <fieldset className="gate-options" disabled={disabled}><legend>{q.type==="MSQ"?"Select every correct option":"Select one option"}</legend>{["A","B","C","D"].map((letter,i)=><label key={letter} className={value?.includes(letter)?"selected":""}><input type={q.type==="MSQ"?"checkbox":"radio"} name={q.id} value={letter} checked={Array.isArray(value)&&value.includes(letter)} onClick={()=>{if(q.type==="MCQ"&&value?.includes(letter))onChange([]);}} onChange={()=>onChange(q.type==="MCQ"?[letter]:value?.includes(letter)?value.filter(x=>x!==letter):[...(Array.isArray(value)?value:[]),letter].sort())}/><span className="gate-option-letter">{letter}</span><span>{q.options?.[i]||`Option ${letter} in the official master paper`}</span></label>)}</fieldset>;
}
