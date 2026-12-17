export const baseline = { traffic: 3000, replicas: 3, hit: 80, delay: 20, cache: true, events: true, failure: "none" };

// One second of independent reads, starting with an empty analytics queue.
// A lookup can succeed from cache while the database is down.
export function simulate({ traffic, replicas, hit, delay, cache, events, failure }) {
  const live = replicas - Number(failure === "server");
  const admitted = Math.min(traffic, live * 1500);
  const hits = cache ? Math.floor(admitted * hit / 100) : 0;
  const reads = Math.min(admitted - hits, failure === "database" ? 0 : 1200);
  const served = hits + reads;
  const backlog = events ? Math.max(0, served - (failure === "consumer" ? 0 : 4000)) : 0;
  const latency = served ? Math.round(delay + 5 + (cache ? 2 : 0) + 30 * reads / served) : null;
  return { live, hits, reads, served, backlog, latency,
    rejected: traffic - admitted, missed: admitted - served };
}
