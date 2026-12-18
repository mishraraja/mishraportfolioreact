import { readFile, writeFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
const build = resolve("build");
const manifest = JSON.parse(await readFile(resolve(build, "asset-manifest.json"), "utf8"));
// Cache the canonical document URL. With cleanUrls, /index.html redirects;
// browsers cannot use that redirected response for an offline navigation.
const contentFiles=[];
for(const group of ["book","solutions"])for(const file of await readdir(resolve(build,"gate-content",group)))if(file.endsWith(".json"))contentFiles.push(`/gate-content/${group}/${file}`);
const assets = [...new Set(["/", "/favicon.svg", "/fonts/inter-latin.woff2", "/fonts/space-grotesk-latin.woff2", "/gate-syllabus-2027.pdf", ...contentFiles, ...Object.values(manifest.files).filter((path) => /\.(js|css|json)$/.test(path))])].sort();
const hash = createHash("sha256");
let bytes = 0;
for (const asset of assets) {
  const data = await readFile(resolve(build, asset === "/" ? "index.html" : "." + asset));
  hash.update(asset); hash.update(data); bytes += data.length;
}
hash.update(await readFile(resolve(build, "offline-worker.js")));
const revision = hash.digest("hex").slice(0, 16);
await writeFile(resolve(build, "offline-assets.js"), `const OFFLINE_RELEASE = ${JSON.stringify(revision)};\nconst OFFLINE_ASSETS = ${JSON.stringify(assets)};\n`);
await writeFile(resolve(build, "offline-info.json"), JSON.stringify({ revision, files: assets.length, bytes }));
console.log(`Offline bundle: ${assets.length} files, ${(bytes / 1024 / 1024).toFixed(2)} MB before compression, release ${revision}`);
