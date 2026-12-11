const STOP = new Set("a an the is are was were what why how when where do does can i to of in on for and or with explain".split(" "));
const ALIASES = { gc: ["garbage", "collection"], di: ["dependency", "injection"], ioc: ["inversion", "control"], jpa: ["persistence"], jwt: ["token"], oop: ["polymorphism", "inheritance"], db: ["database"], sql: ["sql"], transaction: ["transactional", "transactions"], hashmap: ["hashmap", "hash", "map"] };
export const normalizeSearch = text => String(text).replace(/([a-z])([A-Z])/g,"$1 $2").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const words = text => [...new Set(normalizeSearch(text).match(/[a-z0-9]+/g) || [])];
const singular = word => word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0,-1) : word;
function near(a,b) {
  if (Math.abs(a.length-b.length)>1) return false;
  let i=0,j=0,edits=0;
  while(i<a.length && j<b.length) {
    if(a[i]===b[j]) {i++;j++;continue;}
    if(++edits>1) return false;
    if(a.length>=b.length)i++;
    if(b.length>=a.length)j++;
  }
  return edits+(i<a.length||j<b.length?1:0)<=1;
}
export function buildSearchIndex(entries) {
  const postings = new Map(), titles = new Set();
  const documents = entries.map((entry,index) => {
    const title = new Set(words(entry.title));
    for (const token of new Set([...title,...words(entry.text)])) {
      if (!postings.has(token)) postings.set(token,new Map());
      postings.get(token).set(index,title.has(token)?6:1);
      if(title.has(token))titles.add(token);
    }
    return {...entry,normalizedTitle:normalizeSearch(entry.title),literalTitle:new Set(entry.title.normalize("NFKD").toLowerCase().match(/[a-z0-9]+/g)||[])};
  });
  return {documents,postings,titles,vocabulary:[...postings.keys()]};
}
export function searchContent(index, query, {scope="all",pathname="/",limit=24} = {}) {
  const tokens=words(query.slice(0,160)).filter(t=>!STOP.has(t));
  if (!tokens.length) return [];
  const sets=tokens.map(token=>{
    const matches=new Map();
    const forms=new Set([token,singular(token),...(ALIASES[token]||[])]);
    for(const term of index.vocabulary) {
      const exact=forms.has(term)||forms.has(singular(term));
      const prefix=token.length>=2&&term.startsWith(token);
      if(!exact&&!prefix)continue;
      for(const [id,weight] of index.postings.get(term)) matches.set(id,Math.max(matches.get(id)||0,weight*(exact?1:.7)));
    }
    // One-edit tolerance is confined to title words and only used when no exact
    // or prefix term matched; it cannot invent answers or modify stored content.
    if(!matches.size&&token.length>=4)for(const term of index.titles)if(near(token,term))for(const [id,weight] of index.postings.get(term))matches.set(id,Math.max(matches.get(id)||0,weight*.45));
    return matches;
  });
  const scopeMatches=doc=>scope==="page" ? doc.href.split(/[?#]/)[0]===pathname : scope==="java" ? doc.href.startsWith("/java") : scope==="dsa" ? doc.href.startsWith("/dsa") : true;
  return [...sets[0].keys()].filter(id=>sets.every(set=>set.has(id))&&scopeMatches(index.documents[id])).map(id=>{
    const doc=index.documents[id];
    const score=sets.reduce((sum,set)=>sum+set.get(id),0)+(doc.normalizedTitle.includes(normalizeSearch(query.trim()))?15:0)+tokens.filter(token=>doc.literalTitle.has(token)).length*8;
    return {...doc,score};
  }).sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title)).slice(0,limit);
}
