const fs=require("node:fs");
const path=require("node:path");
const assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const syllabus=fs.readFileSync(path.join(root,"src/gate/curriculum.js"),"utf8");
const ids=[...syllabus.matchAll(/id: "([^"]+)", chapter: "([^"]+)"/g)].map(m=>({id:m[1],chapter:m[2]}));
const papers=read("src/gate/papers.json");
const catalog=[];
let words=0,exercises=0;
for(const p of papers){
  const rows=read(`public/gate-content/solutions/${p.id}.json`);
  assert.equal(rows.length,65,p.id);
  for(const [i,row] of rows.entries()){
    const [number,lesson,title,steps,trap,result]=row;
    assert.equal(number,i+1,`${p.id} numbering`);
    assert(ids.some(l=>l.id===lesson),`${p.id} Q${number}: unknown lesson ${lesson}`);
    assert(title.length>5&&steps.length>=3&&steps.every(s=>s.length>10)&&steps.join(" ").length>100&&trap.length>15,`${p.id} Q${number}: incomplete teaching`);
    const q=p.questions[i];
    if(!q.mta){
      const variants=q.answerVariants||[q.answer];
      assert(variants.some(a=>q.type==="NAT"?Number.isFinite(Number(result))&&Number(result)>=a[0]&&Number(result)<=a[1]:result.replace(/[^A-D]/g,"").split("").sort().join("")===a.join("")),`${p.id} Q${number}: computed ${result} disagrees with ${JSON.stringify(variants)}`);
    }
    catalog.push([p.id,number,lesson,title]);
    words+=steps.join(" ").split(/\s+/).length;
  }
}
const found=[];
for(const chapter of new Set(ids.map(l=>l.chapter))){
  const rows=read(`public/gate-content/book/${chapter}.json`);
  for(const [id,prerequisites,sections,question,steps,checks,formulas] of rows){
    assert(ids.some(l=>l.id===id&&l.chapter===chapter),`invalid book lesson ${id}`);
    assert(prerequisites.length>5&&sections.length>=2&&sections.every(s=>s[0].length>5&&s[1].split(/\s+/).length>=60),`${id}: textbook sections too short`);
    assert(question.length>15&&steps.length>=3&&checks.length>=2&&checks.every(c=>c[0].length>10&&c[1].length>5)&&formulas.length>=2,`${id}: incomplete worked practice`);
    found.push(id);exercises+=checks.length;words+=JSON.stringify(rows.find(r=>r[0]===id)).split(/\s+/).length;
  }
}
assert.deepEqual(found.sort(),ids.map(l=>l.id).sort(),"every lesson needs exactly one textbook expansion");
const target=path.join(root,"src/gate/solution-catalog.json");
const compiled=JSON.stringify(catalog)+"\n";
if(process.argv.includes("--write"))fs.writeFileSync(target,compiled);
else assert.equal(fs.readFileSync(target,"utf8"),compiled,"Run node scripts/audit-gate-content.cjs --write after editing metadata");
console.log(`Verified ${catalog.length} worked official answers, ${found.length} textbook expansions, ${exercises} additional solved exercises; ${words.toLocaleString()} whitespace-counted words in the external content library.`);
