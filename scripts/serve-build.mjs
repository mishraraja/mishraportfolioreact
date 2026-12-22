import { once } from "node:events";
import { pathToFileURL } from "node:url";
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("build");
const port = Number(process.env.PORT || 4173);
const deployment = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
const securityHeaders = Object.fromEntries(deployment.headers.find((rule) => rule.source === "/(.*)").headers.map(({ key, value }) => [key, value]));
const types = { ".woff2": "font/woff2", ".wasm": "application/wasm", ".bin": "application/octet-stream", ".txt": "text/plain", ".mp3": "audio/mpeg", ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".pdf": "application/pdf" };
async function serve(req, res) {
  for (const [key, value] of Object.entries(securityHeaders)) res.setHeader(key, value);
  try {
    if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405).end(); return; }
    let url;
    let pathname;
    try {
      url = new URL(req.url, "http://localhost");
      pathname = decodeURIComponent(url.pathname);
      if (pathname.includes("\0")) throw new Error("Invalid path");
    } catch { res.writeHead(400).end(); return; }
    const redirect = deployment.redirects?.find((rule) => rule.source === pathname);
    if (redirect) {
      // Vercel's standard redirects forward query parameters automatically.
      res.writeHead(redirect.permanent ? 308 : 307, { Location: redirect.destination + url.search }).end();
      return;
    }
    let file = path.resolve(root, "." + pathname);
    const relative = path.relative(root, file);
    if (relative.startsWith("..") || path.isAbsolute(relative)) { res.writeHead(403).end(); return; }
    let found = await stat(file).catch(() => null);
    if (deployment.cleanUrls && pathname.endsWith(".html") && found?.isFile()) {
      res.writeHead(308, { Location: pathname.slice(0, -5) + url.search }).end();
      return;
    }
    if (!found?.isFile() && deployment.cleanUrls && !path.extname(pathname)) {
      const document = file.replace(/[\\/]+$/, "") + ".html";
      found = await stat(document).catch(() => null);
      if (found?.isFile()) file = document;
    }
    let status = 200;
    if (pathname === "/") file = path.join(root, "index.html");
    else if (!found?.isFile()) {
      if (pathname.startsWith("/api/") || pathname === "/api" || path.extname(pathname) || !req.headers.accept?.includes("text/html")) { res.writeHead(404).end(); return; }
      file = path.join(root, "404.html");
      status = 404;
    }
    let body = await readFile(file);
    // WebKit probes an audio file with a byte range before starting playback.
    if (path.extname(file) === ".mp3") {
      res.setHeader("Accept-Ranges", "bytes");
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
      if (range) {
        const start = Number(range[1]);
        const end = Math.min(range[2] ? Number(range[2]) : body.length - 1, body.length - 1);
        if (start > end) {
          res.writeHead(416, { "Content-Range": "bytes */" + body.length }).end();
          return;
        }
        status = 206;
        res.setHeader("Content-Range", `bytes ${start}-${end}/${body.length}`);
        body = body.subarray(start, end + 1);
      }
    }
    res.writeHead(status, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store", "Content-Length": body.length });
    res.end(req.method === "HEAD" ? undefined : body);
  } catch { res.writeHead(500).end(); }
}

// Playwright can own this server directly, including on Windows where killing
// a shell-launched process tree may leave the preview running after tests.
export default async function startPreview() {
  const server = http.createServer(serve);
  server.listen(port, "127.0.0.1");
  await once(server, "listening");
  console.log(`Production preview: http://127.0.0.1:${port}`);
  return () => new Promise(resolve => {
    server.close(resolve);
    server.closeAllConnections();
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await startPreview();
