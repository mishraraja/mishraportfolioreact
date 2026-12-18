// [question, options, correct option index, explanation]
export const checks = {
  java: [
    ["Two variables refer to one ArrayList. One adds an item. What does the other see?", ["An empty copy", "The new item", "A compile error"], 1, "Both variables hold a reference to the same list."],
    ["Which comparison checks String contents?", ["a.equals(b) for a non-null a", "a == b", "a = b"], 0, "equals compares characters. The == operator compares object identity."],
    ["What does final prevent for a list variable?", ["Adding elements", "Removing elements", "Reassigning the variable"], 2, "A final reference can still point to a mutable object."],
  ],
  spring: [
    ["Which technique makes a required dependency explicit?", ["A global variable", "Constructor injection", "A static lookup"], 1, "The constructor lists the objects needed to create a valid service."],
    ["Two beans match the same parameter type. How can you select one explicitly?", ["@Qualifier", "@RestController", "@RequestBody"], 0, "A qualifier narrows the set of eligible beans."],
    ["A required service dependency has no matching bean. When does an eager singleton fail?", ["At shutdown", "Only after two calls", "During context initialization"], 2, "The container resolves required dependencies while creating the singleton."],
  ],
  aws: [
    ["An SQS worker crashes before deleting a message. What can happen?", ["The message can be delivered again", "SQS rolls back the database", "The queue is deleted"], 0, "An unacknowledged message can reappear after its visibility timeout."],
    ["How should a payment worker handle a retry?", ["Charge on each attempt", "Use a durable idempotency key", "Ignore all later orders"], 1, "A unique operation key lets the worker reuse a completed outcome."],
    ["Which metric reveals that consumers are falling behind?", ["A shorter queue", "Fewer HTTP requests alone", "Rising age of the oldest message"], 2, "An increasing wait for the oldest message indicates a possible backlog."],
  ],
  dsa: [
    ["Which condition allows ordinary binary search?", ["All values are positive", "Values are sorted", "The length is even"], 1, "Ordering lets you discard an entire half."],
    ["How many candidates remain after three exact halvings of 64?", ["32", "16", "8"], 2, "The candidate counts are 32, 16 and 8."],
    ["Which midpoint expression avoids adding two large nonnegative indices first?", ["low + (high - low) / 2", "(low + high) / 2", "low * high / 2"], 0, "The difference fits when low and high are ordered nonnegative indices."],
  ],
  gate: [
    ["When is P implies Q false?", ["P false, Q false", "P true, Q false", "P true, Q true"], 1, "A true premise with a false conclusion is the only counterexample."],
    ["Which is equivalent to P implies Q?", ["P and Q", "Q implies P", "Not P or Q"], 2, "The disjunction fails exactly when P is true and Q is false."],
    ["Which is the contrapositive of P implies Q?", ["Not Q implies not P", "Q implies P", "Not P implies not Q"], 0, "Negate both propositions and reverse their order."],
  ],
};

// Interview rubrics are learner-scored. Free-text answers stay in the component.
export const interviews = {
  java: [
    ["Explain Java’s argument passing for a mutable list.", "The parameter receives a copy of the reference.", "Mutation is visible to the caller, reassignment is local."],
    ["Why must equals and hashCode agree?", "Equal keys require the same hash.", "Hash collisions still require equality checks."],
    ["Design a thread-safe counter.", "Use an atomic increment or synchronization.", "Explain why a volatile read followed by a write can lose updates."],
  ],
  spring: [
    ["How would you test a checkout service without a live bank?", "Inject a gateway interface through the constructor.", "Pass a fake implementation and assert the requested amount."],
    ["A bean is missing at startup. How do you diagnose it?", "Inspect the failing dependency and active profile.", "Check component scanning or explicit bean configuration."],
    ["What if a payment succeeds but the local transaction rolls back?", "A database rollback cannot undo the external charge.", "Use idempotency and a reconciliation or compensation process."],
  ],
  design: [
    ["Design a product lookup service for 10,000 reads per second.", "Estimate capacity per replica and distribute reads.", "Explain cache misses and database capacity."],
    ["How do you protect the database during a cache outage?", "Bound concurrency or rate-limit requests.", "Discuss load shedding or stale reads and their trade-offs."],
    ["A consumer processes the same order twice. What would you change?", "Persist a unique processing key with the outcome.", "Acknowledge only after durable completion and monitor retries."],
  ],
};
