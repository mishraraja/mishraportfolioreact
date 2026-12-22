const test = require("node:test");
const assert = require("node:assert/strict");
const report = require("../api/client-error.js");

test("reports reject foreign origins and discard user-controlled text", t => {
  t.mock.method(Date, "now", () => 123456);
  const log = t.mock.method(console, "error", () => {});
  const headers = { origin: "https://rajamishra.me", "sec-fetch-site": "same-origin" };
  const res = { setHeader() {}, status(code) { return { end: () => code }; } };
  const req = { method: "POST", headers, body: { kind: "render", area: "java", detail: "private" } };
  assert.equal(report({ ...req, method: "GET" }, res), 405);
  assert.equal(report({ ...req, headers: {} }, res), 403);
  assert.equal(report({ ...req, body: { kind: "private" } }, res), 400);
  assert.equal(report(req, res), 204);
  assert.deepEqual(JSON.parse(log.mock.calls[0].arguments[0]), { event: "client-error", kind: "render", area: "java" });
  for (let i = 1; i < 30; i++) report(req, res);
  assert.equal(report(req, res), 429);
});
