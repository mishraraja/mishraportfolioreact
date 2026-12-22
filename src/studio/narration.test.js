import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { narrationSource } from "./narration";
import scenes from "./scenes.json";
import aws from "../java/aws/lessons.json";

test("every shared step and both endings have a Mary clip and transcript", () => {
  const root = join(process.cwd(), "public");
  const transcripts = JSON.parse(readFileSync(join(root, "narration/mary/transcripts.json"), "utf8"));
  const seen = new Set();
  for (const scene of [...scenes, ...aws]) {
    for (const path of ["steps", "normal", "alternate"]) {
      scene[path].forEach((step, i) => {
        const index = path === "steps" ? i : scene.steps.length + i;
        const key = scene.id + "-" + path + "-" + (i + 1);
        const src = narrationSource(scene, index, path === "alternate");
        expect(src).toBe("/narration/mary/" + key + ".mp3");
        if (path === "steps") expect(narrationSource(scene, index, true)).toBe(src);
        expect(transcripts[key]).toMatch(/\S/);
        expect(statSync(join(root, src)).size).toBeGreaterThan(0);
        expect(seen.has(key)).toBe(false);
        seen.add(key);
      });
    }
  }
  expect([...seen].sort()).toEqual(Object.keys(transcripts).sort());
});
