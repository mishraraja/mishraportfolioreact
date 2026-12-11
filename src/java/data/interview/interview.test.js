import questions from "./questions.json";
import catalog from "./catalog.json";
test("covers all 199 handbook questions exactly once plus the additional questions",()=>{
  const source=questions.map(q=>q.sourceNumber).filter(Number.isInteger).sort((a,b)=>a-b);
  expect(source).toEqual(Array.from({length:199},(_,i)=>i+1));
  expect(questions).toHaveLength(231);
  expect(questions.filter(q=>q.sourceNumber===null)).toHaveLength(catalog.additionalCount);
  expect(new Set(questions.map(q=>q.id)).size).toBe(questions.length);
});
test("has complete explanations, interview answers and deliberate learning order",()=>{
  expect(catalog.chapters).toHaveLength(12);
  expect(catalog.questions.map(q=>q.id)).toEqual(questions.map(q=>q.id));
  questions.forEach((q,i)=>{
    expect(q.order).toBe(i+1);
    expect(q.simple.length).toBeGreaterThan(70);
    expect(q.answer.length).toBeGreaterThan(45);
    expect(q.followUp.endsWith("?")||q.followUp.endsWith(".")).toBe(true);
    expect(catalog.chapters.some(c=>c.id===q.chapter)).toBe(true);
    expect(q.answer).not.toMatch(/Official references and final reminders|Core Java\s+\|\s+Backend engineering/);
  });
  const orders=questions.map(q=>catalog.chapters.find(c=>c.id===q.chapter).order);
  expect(orders).toEqual([...orders].sort((a,b)=>a-b));
});
test("preserves important version and correctness corrections",()=>{
  expect(questions.find(q=>q.sourceNumber===36).answer).toContain("Logical OR");
  expect(questions.find(q=>q.sourceNumber===7).note).toContain("Java 25");
  expect(questions.find(q=>q.sourceNumber===166).note).toContain("ALL_EXCEPTIONS");
});
