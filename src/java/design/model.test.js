import { baseline, simulate } from "./model";

test("cache and database split the read load", () => {
  expect(simulate(baseline)).toMatchObject({ served: 3000, hits: 2400, reads: 600, latency: 33 });
  expect(simulate({ ...baseline, cache: false })).toMatchObject({ served: 1200, missed: 1800 });
  expect(simulate({ ...baseline, failure: "database" }).served).toBe(2400);
});

test("scaling relieves the API but leaves downstream limits visible", () => {
  const burst = { ...baseline, traffic: 10000, replicas: 7 };
  expect(simulate(burst)).toMatchObject({ served: 9200, missed: 800, backlog: 5200 });
  expect(simulate({ ...burst, hit: 90 }).served).toBe(10000);
  expect(simulate({ ...burst, failure: "server" }).rejected).toBe(1000);
});

test("outages preserve accounting and never invent latency", () => {
  expect(simulate({ ...baseline, replicas: 1, failure: "server" })).toMatchObject({ served: 0, latency: null });
  expect(simulate({ ...baseline, failure: "consumer" }).backlog).toBe(3000);
  expect(simulate({ ...baseline, events: false, failure: "consumer" }).backlog).toBe(0);
  expect(simulate({ ...baseline, delay: 120 }).latency).toBe(133);
  for (const failure of ["none", "server", "consumer", "database"]) {
    for (const hit of [0, 50, 100]) {
      const result = simulate({ ...baseline, traffic: 8800, failure, hit });
      expect(result.rejected + result.missed + result.served).toBe(8800);
    }
  }
});
