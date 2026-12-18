import catalog from "../catalog.json";
import { recommendations } from "../storage";

export const tracks = [
  ["backend", "Java & Spring"], ["cloud", "AWS"], ["dsa", "Algorithms"], ["gate", "GATE CS"],
];

export function buildPlan(track, minutes, { reviews, java, dsa, gate }, now = Date.now()) {
  const steps = [];
  const add = (href, title, done) => steps.push({ href, title, done: Boolean(done) });
  if (track === "backend") {
    for (const item of catalog.SIMULATOR) {
      add("/java/simulator?chapter=" + item.id, item.title, reviews?.["java-simulator:" + item.id]?.streak);
    }
    for (const item of catalog.CONCEPTS) {
      add("/java/" + item.world + "#" + item.id, item.title, java?.concepts?.[item.id]);
    }
  } else if (track === "dsa") {
    for (const item of catalog.PROBLEMS) add("/dsa/" + item.slug, item.title, dsa?.problems?.[item.slug]?.mastered);
  } else if (track === "gate") {
    for (const item of catalog.GATE) add("/gate/learn/" + item.id, item.title, gate?.lessons?.[item.id]);
  } else {
    for (const item of catalog.AWS) add(item.href, item.title, reviews?.["aws:" + item.id]?.streak);
  }
  const matches = href => {
    if (href.startsWith("/learning/")) {
      const topic = new URLSearchParams(href.split("?")[1]).get("topic");
      if (track === "backend") return ["java", "spring", "design"].includes(topic) || href.split("?")[0] === "/learning/code";
      return topic === (track === "cloud" ? "aws" : track);
    }
    if (track === "cloud") return href.startsWith("/java/aws");
    if (track === "backend") return href.startsWith("/java/") && !href.startsWith("/java/aws");
    return href.startsWith("/" + track + "/");
  };
  const queue = recommendations(reviews, now).filter(r => r.priority < 2 && matches(r.href));
  const tasks = [];
  let remaining = minutes;
  for (const item of [...queue, ...steps.filter(s => !s.done)]) {
    const duration = item.reason ? 5 : 10;
    if (remaining < duration || tasks.some(task => task.href === item.href)) continue;
    tasks.push({ ...item, duration });
    remaining -= duration;
  }
  return { steps, tasks, planned: minutes - remaining, done: steps.filter(s => s.done).length };
}
