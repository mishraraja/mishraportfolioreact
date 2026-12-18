import { selectTopic, explain, passages, modelStatus } from "./tutorEngine";
import entries from "../../chat/site-index.json";

test("recent topics lead to the right lesson and search stays within course content", () => {
  expect(selectTopic(null, "/java/aws/queue").id).toBe("aws");
  expect(selectTopic("gate", "/java/aws/queue").id).toBe("gate");
  expect(passages("Two Sum", entries, selectTopic("dsa"))[0].href).toBe("/dsa/two-sum");
});

test("the optional browser model receives lesson context and releases its session", async () => {
  const session = { prompt: jest.fn().mockResolvedValue("Answer"), destroy: jest.fn() };
  window.LanguageModel = { availability: async () => "available", create: async () => session };
  try {
    expect(await modelStatus()).toBe("available");
    expect(await explain("Why?", selectTopic("gate"), [], new AbortController().signal)).toBe("Answer");
    expect(session.prompt.mock.calls[0][0]).toContain("GATE CS logic");
    expect(session.destroy).toHaveBeenCalled();
  } finally { delete window.LanguageModel; }
  expect(await modelStatus()).toBe("unavailable");
});
