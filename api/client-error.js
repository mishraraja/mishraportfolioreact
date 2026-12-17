// Log categories only. Reports are untrusted signals, never exception text.
const kinds = new Set(["render", "script", "promise"]);
const areas = new Set(["portfolio", "java", "gate", "dsa", "learning", "engineering"]);
let minute;
let count = 0;

module.exports = function report(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).end();
  if (req.headers.origin !== "https://rajamishra.me" || req.headers["sec-fetch-site"] !== "same-origin") {
    return res.status(403).end();
  }
  if (Number(req.headers["content-length"]) > 128) return res.status(413).end();
  const { kind, area } = req.body || {};
  if (!kinds.has(kind) || !areas.has(area)) return res.status(400).end();
  const now = Math.floor(Date.now() / 60000);
  if (minute !== now) { minute = now; count = 0; }
  if (++count > 30) return res.status(429).end();
  console.error(JSON.stringify({ event: "client-error", kind, area }));
  return res.status(204).end();
};
