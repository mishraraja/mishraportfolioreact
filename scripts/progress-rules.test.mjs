import test from "node:test";
import assert from "node:assert/strict";
const project = "demo-learning-progress";
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, "Run this test through the Firestore emulator, never against production.");
const base = `http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/projects/${project}/databases/(default)`;
const name = path => `projects/${project}/databases/(default)/documents/${path}`;
function token(uid) {
  const encode = value => Buffer.from(JSON.stringify(value)).toString("base64url");
  const now = Math.floor(Date.now()/1000);
  return encode({alg:"none",typ:"JWT"}) + "." + encode({iss:`https://securetoken.google.com/${project}`,aud:project,sub:uid,user_id:uid,iat:now,exp:now+3600,auth_time:now,firebase:{identities:{},sign_in_provider:"google.com"}}) + ".";
}
function value(data) {
  if (data === null) return {nullValue:null};
  if (Array.isArray(data)) return {arrayValue:{values:data.map(value)}};
  if (typeof data === "object") return {mapValue:{fields:Object.fromEntries(Object.entries(data).map(([k,v])=>[k,value(v)]))}};
  if (typeof data === "number") return {integerValue:String(data)};
  return typeof data === "boolean" ? {booleanValue:data} : {stringValue:data};
}
async function request(path, uid, options={}) {
  return fetch(base+path, {...options,headers:{"Content-Type":"application/json",...(uid?{Authorization:"Bearer "+token(uid)}:{})}});
}
function save(path, uid, data, extra={}) {
  return request("/documents:commit",uid,{method:"POST",body:JSON.stringify({writes:[{update:{name:name(path),fields:{version:{integerValue:"1"},value:value(data),...extra}},updateTransforms:[{fieldPath:"updatedAt",setToServerValue:"REQUEST_TIME"}]}]})});
}
const dsa = {xp:35,problems:{"two-sum":{seen:true,mastered:true}},days:["2026-12-11"],predict:{right:0,total:0},radarBest:0,last:"two-sum"};
test("owner can save, read, list and delete progress; other accounts and guests cannot",async()=>{
  const path="users/alice/learning/dsa";
  assert.equal((await save(path,"alice",dsa)).status,200);
  assert.equal((await request("/documents/"+path,"alice")).status,200);
  assert.equal((await request("/documents/users/alice/learning","alice")).status,200);
  for(const uid of [undefined,"bob"]){
    assert.equal((await request("/documents/"+path,uid)).status,403);
    assert.equal((await request("/documents/users/alice/learning",uid)).status,403);
    assert.equal((await save(path,uid,dsa)).status,403);
    assert.equal((await request("/documents/"+path,uid,{method:"DELETE"})).status,403);
  }
  assert.equal((await request("/documents/"+path,"alice",{method:"DELETE"})).status,200);
});
test("all progress sections work with the published schema",async()=>{
  const records={dsa,java:{xp:5,concepts:{a:true},labs:{},bosses:{},games:{},days:[],last:null},reviews:{},guide:{reviewed:["source-to-process"]},simulator:{runtime:{position:2,settings:{authenticated:true,quantity:2,duplicate:false,transactional:true,dependencyPresent:true},updatedAt:123}},activity:{timeZone:"Asia/Calcutta",days:["2026-12-11"],recent:[{href:"/java/simulator?chapter=runtime",title:"Java runtime",at:123}]}};
  records.gate={lessons:{logic:true},exams:{"mock-1":{startedAt:1000,deadline:10801000,submittedAt:0,cursor:0,responses:{"mock-1-q1":["A"]},flagged:[]}}};
  for(const[kind,data]of Object.entries(records)){
    const response=await save("users/alice/learning/"+kind,"alice",data);
    assert.equal(response.status,200,kind+": "+await response.text());
  }
});
test("rejects invalid shapes, extra fields, unknown sections and arbitrary user documents",async()=>{
  for(const data of [{...dsa,xp:-1},{...dsa,predict:{right:2,total:1}},{...dsa,secret:"extra"},{xp:2}]) assert.equal((await save("users/alice/learning/dsa","alice",data)).status,403);
  assert.equal((await save("users/alice/learning/dsa","alice",dsa,{admin:{booleanValue:true}})).status,403);
  assert.equal((await save("users/alice/learning/admin","alice",{})).status,403);
  assert.equal((await save("users/alice/learning/gate","alice",{lessons:{},exams:{},admin:true})).status,403);
  assert.equal((await save("users/alice/learning/gate","bob",{lessons:{},exams:{}})).status,403);
  assert.equal((await save("users/alice","alice",{})).status,403);
});
