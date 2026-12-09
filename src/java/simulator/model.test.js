import { requestTrace, runtimeTrace, startupTrace } from "./model.mjs";

test("authentication and validation failures cannot mutate durable state", () => {
  const unauthorized = requestTrace({ authenticated: false });
  expect(unauthorized.status).toBe(401);
  expect(unauthorized.frames.some((frame) => frame.node === "Controller")).toBe(false);
  expect(unauthorized.final).toMatchObject({ stock: 10, orders: 0, sql: 0 });
  for (const quantity of [0, -1, 1.5, "", NaN]) {
    const invalid = requestTrace({ quantity });
    expect(invalid.status).toBe(400);
    expect(invalid.final).toMatchObject({ stock: 10, orders: 0, sql: 0 });
  }
});

test("a successful service transaction keeps flushed stock uncommitted until commit", () => {
  const result = requestTrace({ quantity: 3 });
  const reserved = result.frames.find((frame) => frame.title === "Reserve stock");
  expect(reserved.snapshot).toMatchObject({ stock: 10, pendingStock: 7, orders: 0, transaction: "Active" });
  expect(result.final).toMatchObject({ stock: 7, orders: 1, transaction: "Committed", pendingStock: "None", status: 201 });
  expect(result.frames[0].snapshot).toMatchObject({ stock: 10, orders: 0, sql: 0 });
});

test("a duplicate rolls back both writes only when the outer service transaction exists", () => {
  const atomic = requestTrace({ duplicate: true, transactional: true });
  const separate = requestTrace({ duplicate: true, transactional: false });
  expect(atomic.final).toMatchObject({ status: 409, stock: 10, orders: 1, transaction: "Rolled back" });
  expect(separate.final).toMatchObject({ status: 409, stock: 8, orders: 1 });
  expect(separate.frames.find((frame) => frame.title === "Reserve stock").snapshot.stock).toBe(8);
});

test("insufficient stock is rejected before writes and request runs are independent", () => {
  const result = requestTrace({ quantity: 11 });
  expect(result.final).toMatchObject({ status: 409, stock: 10, orders: 0, sql: 1 });
  requestTrace({ quantity: 9 });
  expect(requestTrace().final.stock).toBe(8);
});

test("a missing required bean prevents startup readiness", () => {
  const failed = startupTrace({ dependencyPresent: false });
  expect(failed.frames.at(-1).snapshot).toMatchObject({ application: "Startup failed", listener: "Not ready" });
  expect(failed.frames.some((frame) => frame.node === "Ready")).toBe(false);
  expect(startupTrace().frames.at(-1).snapshot).toMatchObject({ application: "Ready", beans: 3 });
});

test("runtime references share one object and returning does not promise immediate collection", () => {
  const frames = runtimeTrace().frames;
  expect(frames.find((frame) => frame.title.startsWith("A second reference")).snapshot).toMatchObject({ heap: "#42 Order { quantity: 3 }" });
  expect(frames.at(-1).snapshot.heap).toContain("collection time unspecified");
});
