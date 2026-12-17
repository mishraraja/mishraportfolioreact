import { CHAPTERS, LESSONS, STUDY_PLAN } from "./curriculum";
import { MOCKS, makeMock, scorePaper, gradeQuestion, isValidNumber, displayAnswer } from "./questions";
import PAPERS from "./papers.json";
import { SOLUTIONS } from "./solutions";
import { newAttempt, remainingSeconds, finishAttempt, EMPTY_GATE } from "./progress";
import { getProgress, setProgress, setProgressOwner } from "../learning/progressStore";
import { createBackup, parseBackup, restoreBackup } from "../learning/storage";
import { validateProgress } from "../learning/validation";
import { mergeProgress } from "../learning/mergeProgress";

beforeEach(()=>{localStorage.clear();setProgressOwner(null);});
afterEach(()=>setProgressOwner(null));
const responseFor=q=>q.type==="NAT"?String((q.answer[0]+q.answer[1])/2):q.answer;

test("the book maps every supplied CS section and each lesson has a worked example and recall check",()=>{
  expect(CHAPTERS).toHaveLength(11);
  expect(new Set(LESSONS.map(l=>l.id)).size).toBe(LESSONS.length);
  for(const chapter of CHAPTERS) expect(LESSONS.filter(l=>l.chapter===chapter.id).length).toBeGreaterThanOrEqual(3);
  for(const l of LESSONS){
    expect(l.concepts.length).toBeGreaterThanOrEqual(2);
    expect(l.method.length).toBeGreaterThanOrEqual(3);
    expect(l.example.steps.length).toBeGreaterThanOrEqual(3);
    expect(l.check.answer.length).toBeGreaterThan(10);
  }
  expect(STUDY_PLAN.map(p=>p.chapters).flat().sort()).toEqual(CHAPTERS.map(c=>c.id).sort());
});

test.each(MOCKS.map(m=>[m.id]))("%s has the 65-question, 100-mark CS blueprint and valid independent answers",id=>{
  const p=makeMock(id);
  expect(p.minutes).toBe(180);expect(p.questions).toHaveLength(65);
  expect(new Set(p.questions.map(q=>q.id)).size).toBe(65);
  expect(p.questions.reduce((s,q)=>s+q.marks,0)).toBe(100);
  expect(p.questions.filter(q=>q.chapter==="aptitude").reduce((s,q)=>s+q.marks,0)).toBe(15);
  expect(p.questions.filter(q=>q.chapter==="mathematics").reduce((s,q)=>s+q.marks,0)).toBe(13);
  expect(new Set(p.questions.map(q=>q.type))).toEqual(new Set(["MCQ","MSQ","NAT"]));
  for(const q of p.questions){
    expect(LESSONS.some(l=>l.id===q.lesson)).toBe(true);
    expect(q.steps).toHaveLength(3);
    if(q.type!=="NAT"){
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.answer.length).toBeGreaterThan(0);
    }else expect(q.answer.every(Number.isFinite)).toBe(true);
  }
  const perfect=Object.fromEntries(p.questions.map(q=>[q.id,responseFor(q)]));
  expect(scorePaper(p,perfect)).toMatchObject({score:100,correct:65,skipped:0,incorrect:0});
});

test("original numeric answers are independently checked against exhaustive small models",()=>{
  for(const m of MOCKS){
    const p=makeMock(m.id),s=m.seed;
    const byLesson=id=>p.questions.filter(q=>q.lesson===id);
    const logic=byLesson("logic")[0];
    let satisfying=0;for(let mask=0;mask<2**(s+3);mask++)if((mask&3)===3)satisfying++;
    expect(gradeQuestion(logic,String(satisfying)).status).toBe("correct");
    const tree=p.questions.find(q=>q.prompt.includes("spanning tree have"));
    expect(gradeQuestion(tree,String(s+4)).status).toBe("correct");
    const recurrence=p.questions.find(q=>q.prompt.startsWith("T(1)"));
    const solve=n=>n===1?1:2*solve(n/2)+n;
    expect(gradeQuestion(recurrence,String(solve(2**(s+2)))).status).toBe("correct");
    const chain=p.questions.find(q=>q.prompt.startsWith("a₀"));let a=2;for(let i=0;i<s+3;i++)a=3*a+1;
    expect(gradeQuestion(chain,String(a)).status).toBe("correct");
  }
});

test("the official archive contains exactly five years, eight complete keys and valid source-page links",()=>{
  expect([...new Set(PAPERS.map(p=>p.year))]).toEqual([2022,2023,2024,2025,2026]);
  expect(PAPERS).toHaveLength(8);
  for(const p of PAPERS){
    expect(p.questions).toHaveLength(65);
    expect(p.questions.map(q=>q.number)).toEqual(Array.from({length:65},(_,i)=>i+1));
    expect(p.questions.reduce((s,q)=>s+q.marks,0)).toBe(100);
    expect(p.paperUrl).toMatch(/^https:\/\/gate2026\.iitg\.ac\.in\//);
    expect(p.keyUrl).toMatch(/^https:\/\/gate2026\.iitg\.ac\.in\//);
    expect(p.questions.every(q=>q.page>=1)).toBe(true);
    expect(scorePaper(p,Object.fromEntries(p.questions.map(q=>[q.id,responseFor(q)]))).score).toBe(100);
  }
  expect(SOLUTIONS).toHaveLength(520);
  for(const solution of SOLUTIONS){
    expect(PAPERS.find(p=>p.id===solution.paper).questions.some(q=>q.number===solution.number)).toBe(true);
    expect(LESSONS.some(l=>l.id===solution.lesson)).toBe(true);
  }
});

test("scoring applies negative marking only to MCQs and never grants partial MSQ marks",()=>{
  const q={marks:2,type:"MCQ",answer:["A"]};
  expect(gradeQuestion(q,["B"]).score).toBeCloseTo(-2/3);
  expect(gradeQuestion({...q,marks:1},["B"]).score).toBeCloseTo(-1/3);
  expect(gradeQuestion(q,[])).toEqual({status:"skipped",score:0});
  const msq={...q,type:"MSQ",answer:["A","C"]};
  expect(gradeQuestion(msq,["C","A"]).score).toBe(2);
  for(const response of [["A"],["A","B","C"],["A","A"]])expect(gradeQuestion(msq,response).score).toBe(0);
  const nat={...q,type:"NAT",answer:[1.4,1.6]};
  expect(gradeQuestion(nat,"1.4").score).toBe(2);
  expect(gradeQuestion(nat,"1.6").score).toBe(2);
  expect(gradeQuestion(nat,"1.7").score).toBe(0);
  for(const invalid of ["0x10","NaN","Infinity","1/2","1,5",""])expect(isValidNumber(invalid)).toBe(false);
  expect(isValidNumber("-1.5e-2")).toBe(true);
});

test("official 2023 alternate answers remain alternatives rather than an incorrectly widened range",()=>{
  const paper=PAPERS.find(p=>p.year===2023);
  const q27=paper.questions[26],q30=paper.questions[29];
  expect(gradeQuestion(q27,["A","C","D"]).score).toBe(1);
  expect(gradeQuestion(q27,["C","D"]).score).toBe(1);
  expect(gradeQuestion(q27,["A","D"]).score).toBe(0);
  expect(gradeQuestion(q30,"2").score).toBe(1);
  expect(gradeQuestion(q30,"4").score).toBe(1);
  expect(gradeQuestion(q30,"3").score).toBe(0);
  expect(displayAnswer(q30)).toBe("2 or 4");
  expect(gradeQuestion(paper.questions[1],undefined)).toEqual({status:"awarded",score:1});
});

test("a submitted attempt freezes its responses, records revision once and survives backup restore",()=>{
  const paper=makeMock("mock-1"),attempt=newAttempt(paper,1000);
  attempt.responses[paper.questions[0].id]=paper.questions[0].answer;
  setProgress("gate",{...EMPTY_GATE,lessons:{logic:true},exams:{[paper.id]:attempt}});
  expect(remainingSeconds(attempt,2000)).toBe(10799);
  expect(remainingSeconds(attempt,attempt.deadline+1)).toBe(0);
  expect(finishAttempt(paper,null,3000)).toBe(true);
  expect(finishAttempt(paper,null,4000)).toBe(false);
  expect(getProgress("reviews")["gate:mock-1-q1"].attempts).toBe(1);
  const backup=parseBackup(JSON.stringify(createBackup()));localStorage.clear();restoreBackup(backup);
  expect(getProgress("gate").lessons.logic).toBe(true);
  expect(getProgress("gate").exams[paper.id].submittedAt).toBe(3000);
});

test("older v2 backups remain importable and GATE schema rejects malformed timed responses",()=>{
  const old=createBackup();delete old.data.gate;
  expect(parseBackup(JSON.stringify(old)).data.gate).toBeNull();
  const paper=makeMock("mock-1"),attempt=newAttempt(paper,1000);
  for(const patch of [{cursor:65},{deadline:0},{responses:{a:["Z"]}},{responses:{a:["A","A"]}},{responses:{a:"1".repeat(51)}}]){
    expect(()=>validateProgress("gate",{lessons:{},exams:{"mock-1":{...attempt,...patch}}})).toThrow();
  }
});

test("cloud merges never mix two retakes or revive a finished exam with a stale draft",()=>{
  const p=makeMock("mock-1"),old=newAttempt(p,1000),fresh=newAttempt(p,2000);
  old.responses.a=["A"];fresh.responses.b=["B"];
  const state=a=>({lessons:{},exams:{"mock-1":a}});
  expect(mergeProgress("gate",state(fresh),state(old),state({...old,cursor:1})).exams["mock-1"]).toEqual(fresh);
  const submitted={...old,submittedAt:3000};
  expect(mergeProgress("gate",state(submitted),state(old),state({...old,cursor:2})).exams["mock-1"]).toEqual(submitted);
});

test("a delayed submission from another account cannot write to the current account",()=>{
  const p=makeMock("mock-1");setProgressOwner("alice");
  setProgress("gate",{...EMPTY_GATE,exams:{[p.id]:newAttempt(p)}});
  setProgressOwner("bob");expect(finishAttempt(p,"alice")).toBe(false);
  expect(getProgress("gate")).toBeNull();expect(getProgress("reviews")).toBeNull();
});

test("official papers schedule exact question links with one review write per submission", () => {
  const paper = PAPERS[0], attempt = newAttempt(paper, 1000);
  for (const q of paper.questions) if (!q.mta) attempt.responses[q.id] = responseFor(q);
  setProgress("gate", { lessons: {}, exams: { [paper.id]: attempt } });
  const write = jest.spyOn(Storage.prototype, "setItem");
  try {
    expect(finishAttempt(paper, null, 3000)).toBe(true);
    expect(write.mock.calls.filter(([key]) => key === "rm.reviews.v1")).toHaveLength(1);
    const reviews = parseBackup(JSON.stringify(createBackup())).data.reviews;
    for (const q of paper.questions.filter(q => !q.mta)) {
      expect(reviews["gate:" + q.id].href).toBe(`/gate/papers/${paper.id}#q${q.number}`);
    }
  } finally { write.mockRestore(); }
});

test("a timer from an earlier attempt cannot submit a later retake", () => {
  const paper = makeMock("mock-1");
  setProgress("gate", { lessons: {}, exams: { [paper.id]: newAttempt(paper, 2000) } });
  expect(finishAttempt(paper, null, 5000, 1000)).toBe(false);
  expect(getProgress("gate").exams[paper.id].submittedAt).toBe(0);
});

test("concurrent saves preserve other questions without combining different answers", () => {
  const paper = makeMock("mock-1"), attempt = newAttempt(paper, 1000);
  const state = responses => ({ lessons: {}, exams: { [paper.id]: { ...attempt, responses } } });
  const merged = mergeProgress("gate", state({ a: ["B"], b: ["D"] }), state({ a: ["A"] }), state({ a: ["C"] }));
  expect(merged.exams[paper.id].responses).toEqual({ a: ["C"], b: ["D"] });
});
