// Read-only production probes. No accounts, chat messages or stored credentials.
import { CANONICAL_SITE_URL } from "./site-config.mjs";

const origin = new URL(process.env.LIVE_SITE_URL || CANONICAL_SITE_URL);
async function get(path, type) {
  const res = await fetch(new URL(path, origin), {
    redirect: "manual", signal: AbortSignal.timeout(15000), cache: "no-store",
  });
  if (res.status !== 200 || !res.headers.get("content-type")?.includes(type)) {
    throw new Error(path + " returned " + res.status + " " + res.headers.get("content-type"));
  }
  return res;
}

const manifest = await (await get("/asset-manifest.json", "application/json")).json();
const entry = manifest.entrypoints.find(file => /index-.*\.js$/.test(file));
if (!entry) throw new Error("Missing application entry point");
await get("/" + entry, "javascript");
for (const path of ["/", "/java", "/java/system-design", "/java/aws", "/dsa", "/gate", "/learning", "/learning/code", "/learning/tutor", "/learning/interview", "/learning/assessment", "/learning/analytics"]) {
  const response = await get(path, "text/html");
  const html = await response.text();
  if (!html.includes(entry) || !html.includes('rel="canonical" href="' + CANONICAL_SITE_URL + path + '"')) {
    throw new Error("Incorrect route or outdated build: " + path);
  }
  if (response.headers.get("x-content-type-options") !== "nosniff" ||
      !response.headers.get("content-security-policy")?.includes("frame-ancestors 'none'")) {
    throw new Error("Missing response protections: " + path);
  }
}
await get("/java-runtime/v1/worker-java.js", "javascript");
const chat = await (await get("/api/chat", "application/json")).json();
if (typeof chat.aiEnabled !== "boolean") throw new Error("Chat health check failed");
const clip = await get("/narration/mary/agent-steps-1.mp3", "audio/mpeg");
if ((await clip.arrayBuffer()).byteLength < 1024) throw new Error("Incomplete narration");
console.log("Production checks passed for pages, response headers, scripts, chat and audio.");
