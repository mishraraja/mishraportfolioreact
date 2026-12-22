import { buildPlan, tracks } from "./plan";

test("prioritizes weak topics and removes completed milestones without exceeding the budget", () => {
  const result = buildPlan("dsa", 15, {
    dsa: { problems: { "two-sum": { mastered: true } } },
    reviews: { weak: { title: "Arrays", href: "/dsa/arrays", streak: 0, dueAt: 20 } },
  }, 10);
  expect(result.done).toBe(1);
  expect(result.tasks[0].title).toBe("Arrays");
  expect(result.planned).toBe(15);
  expect(result.tasks.map(t => t.href)).not.toContain("/dsa/two-sum");
});
test.each(tracks)("builds a distinct, bounded %s plan", id => {
  const { tasks, steps, planned } = buildPlan(id, 30, {});
  expect(tasks.length).toBeGreaterThan(0);
  expect(new Set(steps.map(s => s.href)).size).toBe(steps.length);
  expect(planned).toBeLessThanOrEqual(30);
});
