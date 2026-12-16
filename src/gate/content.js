import { useEffect, useState } from "react";

const requests=new Map();
export function loadContent(resource) {
  if(!/^(book\/[a-z-]+|solutions\/20\d{2}-cs[12]?)$/.test(resource))return Promise.reject(new Error("Unknown course resource"));
  if(!requests.has(resource)) {
    const request=fetch(`/gate-content/${resource}.json`).then(r=>{
      if(!r.ok)throw new Error("Course content could not be loaded");
      return r.json();
    }).then(rows=>{
      if(!Array.isArray(rows)||!rows.length)throw new Error("Course content is unavailable");
      return rows;
    }).catch(error=>{requests.delete(resource);throw error;});
    requests.set(resource,request);
  }
  return requests.get(resource);
}
export function useContent(resource) {
  const [state,setState]=useState(null),[retry,setRetry]=useState(0);
  useEffect(()=>{
    if(!resource)return undefined;
    let active=true;
    loadContent(resource).then(rows=>{if(active)setState({resource,rows});},()=>{if(active)setState({resource,error:true});});
    return ()=>{active=false;};
  },[resource,retry]);
  const current=state?.resource===resource?state:null;
  return {...current,retry:()=>{setState(null);setRetry(n=>n+1);}};
}
export function unpackSolution(paper,row) {
  const [number,lesson,title,steps,trap,result]=row;
  return {paper,number,lesson,title,steps,trap,result};
}
export function unpackLesson(row) {
  const [id,prerequisites,sections,question,steps,exercises,formulas]=row;
  return {id,prerequisites,sections,example:{question,steps},exercises,formulas};
}
