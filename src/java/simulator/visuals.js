const node = (id, detail, badge) => ({ id, detail, badge });
const edge = (from, to, label, returning = false, status) => ({ from, to, label, returning, status });

export const VISUALS = {
  runtime: {
    title: "From source to a living object",
    memory: "Variables hold references. Objects can be shared.",
    analogy: "Two bookmarks can point to the same page. Moving one bookmark does not copy the page.",
    nodes: [node("Source", "The Java text you write.", "{ }"), node("Bytecode", "The compiled instructions in class files.", "01"), node("JVM", "The runtime that executes those instructions.", "VM"), node("Stack", "A thread's method frames and local references.", "ST"), node("Heap", "The logical area containing shared objects.", "HP"), node("GC", "Unreachable objects may become collectible.", "GC")],
    edges: [edge("Source", "Bytecode", "compile"), edge("Bytecode", "JVM", "load"), edge("JVM", "Stack", "execute a method"), edge("Stack", "Heap", "hold a reference"), edge("JVM", "Heap", "allocate an object"), edge("Heap", "GC", "check reachability"), edge("Stack", "JVM", "return from a call", true)],
  },
  startup: {
    title: "Watch the application assemble",
    memory: "Spring wires the objects before the application is ready.",
    analogy: "A kitchen needs its equipment and team in place before it can take an order.",
    nodes: [node("Launch", "The application entry point starts bootstrapping.", "GO"), node("Configuration", "Settings and conditions describe what to create.", "CFG"), node("Container", "The context creates and wires managed beans.", "CTX"), node("Repository", "A configured data-access bean.", "REP"), node("Service", "Business behavior receives its collaborators.", "SVC"), node("Controller", "The HTTP boundary receives the service.", "HTTP"), node("Ready", "This example can accept application traffic.", "OK")],
    edges: [edge("Launch", "Configuration", "bootstrap"), edge("Configuration", "Container", "read definitions"), edge("Container", "Repository", "create bean"), edge("Container", "Service", "create bean"), edge("Container", "Controller", "create bean"), edge("Repository", "Service", "inject dependency"), edge("Service", "Controller", "inject dependency"), edge("Controller", "Ready", "complete startup")],
  },
  request: {
    title: "A request travels out. A result comes back.",
    memory: "A response reports the result. A transaction decides which writes stay.",
    analogy: "A single checkout should either reserve stock and create the order together, or undo both.",
    nodes: [node("Client", "Sends the HTTP request.", "UI"), node("Security", "Checks configured access before the controller.", "KEY"), node("Controller", "Converts input and handles the HTTP boundary.", "HTTP"), node("Service", "Applies business rules and a transaction boundary.", "SVC"), node("Repository", "Delegates persistence operations.", "REP"), node("Database", "Executes SQL and enforces constraints.", "DB"), node("Response", "Returns the configured status, headers and body.", "OUT")],
    edges: [edge("Client", "Security", "request"), edge("Security", "Controller", "allow access"), edge("Controller", "Service", "delegate"), edge("Service", "Repository", "read / write"), edge("Repository", "Database", "SQL"), edge("Database", "Repository", "result / error", true), edge("Repository", "Service", "return / throw", true), edge("Service", "Controller", "outcome", true), edge("Controller", "Response", "HTTP representation", true), edge("Security", "Response", "reject unauthorized request", true,401), edge("Response", "Client", "send response", true)],
  },
  collections: {
    title: "Follow a key into a HashMap",
    memory: "Hash locates a bucket. Equality identifies the key.",
    analogy: "A shelf number narrows the search; you still check the book's identity.",
    nodes: [node("Key", "A key participates in the equality contract.", "KEY"), node("Hash", "A hash helps locate a bucket.", "#"), node("Bucket", "Different keys can land in the same bucket.", "BIN"), node("Equality", "The map checks whether a key matches.", "=="), node("Entry", "The matching entry holds the value.", "K:V"), node("Value", "The lookup returns the matching value, if present.", "VAL")],
    edges: [edge("Key", "Hash", "hashCode"), edge("Hash", "Bucket", "locate"), edge("Bucket", "Equality", "compare keys"), edge("Equality", "Entry", "match"), edge("Entry", "Value", "read value"), edge("Value", "Key", "lookup result", true)],
  },
  concurrency: {
    title: "Two threads meet at shared state",
    memory: "Visibility is not the same guarantee as atomicity.",
    analogy: "Two people can both see the counter and still overwrite each other's update.",
    nodes: [node("Thread A", "One independently scheduled execution path.", "A"), node("Thread B", "Another path can interleave with the first.", "B"), node("Shared value", "Both threads can access the same value.", "N"), node("Read", "Each operation first observes a value.", "R"), node("Update", "A compound operation calculates a new value.", "+1"), node("Write", "An unsafe write can overwrite another update.", "W")],
    edges: [edge("Thread A", "Shared value", "access"), edge("Thread B", "Shared value", "access"), edge("Shared value", "Read", "observe"), edge("Read", "Update", "calculate"), edge("Update", "Write", "store"), edge("Write", "Shared value", "publish update", true)],
  },
  database: {
    title: "One screen can cause many database trips",
    memory: "Measure the SQL. Fetch timing does not guarantee query shape.",
    analogy: "Collecting a shopping list in one planned trip can beat returning for each item.",
    nodes: [node("Page", "Requests data for the screen.", "UI"), node("Service", "Chooses the required data shape.", "SVC"), node("Query", "Loads the initial rows.", "SQL"), node("Entities", "The result contains domain objects.", "OBJ"), node("Relation", "Accessing a relation may trigger more queries.", "N+1"), node("Database", "The lab counts illustrative database trips.", "DB")],
    edges: [edge("Page", "Service", "request data"), edge("Service", "Query", "fetch plan"), edge("Query", "Database", "initial query"), edge("Database", "Entities", "rows", true), edge("Entities", "Relation", "access related data"), edge("Relation", "Database", "possible extra query"), edge("Entities", "Page", "render result", true)],
  },
  resilience: {
    title: "Contain a failure and probe for recovery",
    memory: "An open breaker avoids ordinary calls to a failing dependency.",
    analogy: "A closed road needs a diversion; a later test checks whether it is safe to reopen.",
    nodes: [node("Caller", "Starts an operation.", "UI"), node("Breaker", "Decides whether the call is allowed.", "CB"), node("Service", "The dependency may succeed or fail.", "API"), node("Failures", "Recorded failures influence breaker state.", "ERR"), node("Fallback", "A configured alternative handles rejected calls.", "ALT"), node("Probe", "A permitted trial checks recovery.", "TRY")],
    edges: [edge("Caller", "Breaker", "call"), edge("Breaker", "Service", "closed: allow"), edge("Service", "Failures", "report outcome", true), edge("Failures", "Breaker", "update state", true), edge("Breaker", "Fallback", "open: reject or fallback"), edge("Breaker", "Probe", "half-open trial"), edge("Probe", "Service", "test recovery")],
  },
  testing: {
    title: "Choose what runs for real in a test",
    memory: "Mocks replace behavior. Spies can run real methods.",
    analogy: "A stand-in follows a script; a real performer with selected scripted lines is closer to a spy.",
    nodes: [node("Test", "Arranges inputs and invokes behavior.", "TEST"), node("Subject", "The code whose behavior is being tested.", "SUT"), node("Mock", "A test double can replace a dependency.", "MOCK"), node("Spy", "A real object can have selected methods stubbed.", "SPY"), node("Result", "Observe the returned value or effect.", "OUT"), node("Assertion", "Check the behavior the test requires.", "OK?")],
    edges: [edge("Test", "Subject", "invoke"), edge("Subject", "Mock", "substitute dependency"), edge("Subject", "Spy", "wrap real object"), edge("Mock", "Result", "configured behavior", true), edge("Spy", "Result", "real or stubbed behavior", true), edge("Result", "Assertion", "check outcome")],
  },
  delivery: {
    title: "Follow a change into shared history",
    memory: "Commit records a snapshot. Revert adds an undo commit.",
    analogy: "Shared history is a logbook: add a correction rather than quietly tearing out a page.",
    nodes: [node("Working tree", "Edit files locally.", "EDIT"), node("Index", "Stage the content intended for a commit.", "ADD"), node("Commit", "Record the staged snapshot in history.", "SHA"), node("Branch", "A branch name points to a commit.", "REF"), node("Merge", "Integrate histories deliberately.", "JOIN"), node("Revert", "Record a new commit that reverses a change.", "UNDO")],
    edges: [edge("Working tree", "Index", "stage"), edge("Index", "Commit", "record snapshot"), edge("Commit", "Branch", "advance reference"), edge("Branch", "Merge", "integrate"), edge("Merge", "Revert", "undo published change"), edge("Revert", "Commit", "new commit", true)],
  },
};

export function diagramLayout(count, compact) {
  const wide = count === 7 ? [[12,19],[50,19],[88,19],[88,55],[50,55],[12,55],[12,87]] : [[12,23],[38,23],[65,23],[88,53],[62,79],[22,79]];
  const narrow = count === 7 ? [[25,12],[75,12],[75,37],[25,37],[25,62],[75,62],[50,88]] : [[25,16],[75,16],[75,50],[25,50],[25,84],[75,84]];
  return (compact ? narrow : wide).slice(0,count);
}

export function connectionPath(start, end, returning, height) {
  const [x1,y1] = [start[0] * 10,start[1] * height / 100];
  const [x2,y2] = [end[0] * 10,end[1] * height / 100];
  const bend = returning ? -42 : 32;
  if (Math.abs(y2-y1) < 12) return `M ${x1} ${y1} C ${x1} ${y1+bend}, ${x2} ${y2+bend}, ${x2} ${y2}`;
  return `M ${x1} ${y1} C ${x1+bend*2} ${y1+(y2-y1)/2}, ${x2+bend*2} ${y1+(y2-y1)/2}, ${x2} ${y2}`;
}
