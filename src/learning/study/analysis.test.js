import { gateResults, summarize, percent } from "./analysis";
import { checks, interviews } from "./bank";
import topics from "./topics.json";
import { recordAnswer } from "../storage";
import { getProgress } from "../progressStore";

test("interview scores stay separate from graded learning", () => {
  localStorage.clear();
  expect(recordAnswer("skill:java:0", "References", "/learning/assessment?topic=java", true)).toBe(true);
  expect(recordAnswer("mock:java:0", "Interview", "/learning/interview?topic=java", false)).toBe(true);
  expect(summarize(getProgress("reviews"))).toMatchObject({ attempts: 1, correct: 1 });
  expect(percent(0, 0)).toBe("—");
  expect(recordAnswer("skill:java:1", "Unsafe", "/learning/assessment?topic=//bad", true)).toBe(false);
});

test("only submitted GATE attempts count and elapsed time stops at the deadline", () => {
  const attempt = { startedAt: 10000, submittedAt: 200000, deadline: 130000, responses: {} };
  const result = gateResults({ "mock-1": attempt, "mock-2": { ...attempt, submittedAt: 0 } });
  expect(result.papers).toHaveLength(1);
  expect(result.papers[0]).toMatchObject({ minutes: 2, score: 0, answered: 0 });
  expect(result.subjects.reduce((n, s) => n + s.skipped, 0)).toBe(65);
});

test("all guided topics have audio and answer keys", () => {
  const fs = require("node:fs");
  for (const topic of topics) {
    for (const language of ["en","hi","mix"]) {
      expect(topic[language]).toBeTruthy();
      expect(fs.statSync("public/narration/tutor/" + topic.id + "-" + language + ".mp3").size).toBeGreaterThan(10000);
    }
    for (const [title, options, key, reason] of checks[topic.id]) {
      expect(title && options[key] && reason).toBeTruthy();
    }
  }
  for (const track of Object.values(interviews)) expect(track).toHaveLength(3);
});
