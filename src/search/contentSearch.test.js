import { buildSearchIndex, searchContent } from "./contentSearch";
const index=buildSearchIndex([
  {id:"one",title:"Transactional boundaries",href:"/java/spring#transactional",text:"Rollback and proxy self-invocation."},
  {id:"two",title:"Two Sum",href:"/dsa/two-sum",text:"Find two indices with a hash map."},
  {id:"three",title:"Plain explanation",href:"/java/interview#interview-q164",text:"Transactional boundaries and database behavior."},
]);
test("ranks title matches above body matches and handles prefixes",()=>{
  expect(searchContent(index,"transac").map(x=>x.id)).toEqual(["one","three"]);
  expect(searchContent(index,"transactional")[0].id).toBe("one");
});
test("handles one-edit typos without accepting unrelated text",()=>{
  expect(searchContent(index,"transactonal")[0].id).toBe("one");
  expect(searchContent(index,"unicorn")).toEqual([]);
});
test("requires all query terms and respects page and arcade scopes",()=>{
  expect(searchContent(index,"transactional rollback").map(x=>x.id)).toEqual(["one"]);
  expect(searchContent(index,"transactional",{scope:"page",pathname:"/java/interview"}).map(x=>x.id)).toEqual(["three"]);
  expect(searchContent(index,"hash map",{scope:"dsa"}).map(x=>x.id)).toEqual(["two"]);
  expect(searchContent(index,"hash map",{scope:"java"})).toEqual([]);
  expect(searchContent(index,"the what is")).toEqual([]);
});
test("an exact HashMap title word ranks above the longer ConcurrentHashMap word",()=>{
 const maps=buildSearchIndex([{id:"concurrent",title:"ConcurrentHashMap internals",href:"/java/concurrency",text:"Map updates"},{id:"hash",title:"HashMap internals",href:"/java/collections",text:"Map buckets"}]);
 expect(searchContent(maps,"hashmap")[0].id).toBe("hash");
});
