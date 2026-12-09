const step = (node, title, explanation, code, snapshot, term, meaning) => ({ node, title, explanation, code, snapshot: { ...snapshot }, term, meaning });

export function runtimeTrace() {
  const nodes = ["Source", "Bytecode", "JVM", "Stack", "Heap", "GC"];
  const frames = [
    step("Source", "Start with a Java source file", "An Order class describes data and behavior. Writing the file has not started an application or allocated an Order in the application heap.", "class Order { int quantity; }", { artifact: "Order.java", process: "Not started", stack: "No application frame", heap: "No Order object" }, "Source", "Human-readable program text."),
    step("Bytecode", "Compile source to class files", "The compiler checks the program and produces bytecode. A build tool can also resolve dependencies, run tests and package these files. Build-time work is separate from application startup.", "javac Order.java", { artifact: "Order.class", process: "Not started", stack: "No application frame", heap: "No Order object" }, "Bytecode", "Instructions in a class file that a compatible JVM can execute."),
    step("JVM", "Launch an operating-system process", "The Java launcher starts the JVM. Classes are loaded, linked and initialized as needed. The JVM can interpret bytecode and compile hot paths; it need not compile everything before execution starts.", "java Application", { artifact: "Compiled classes", process: "Running", stack: "main()", heap: "Runtime objects" }, "JVM", "The runtime implementation that executes Java class files."),
    step("Stack", "Call a method", "Calling placeOrder creates a method frame in the current thread's stack. It contains local slots and execution state. Each thread has its own stack.", "placeOrder(2);", { artifact: "Compiled classes", process: "Running", stack: "main() → placeOrder(qty=2)", heap: "Runtime objects" }, "Frame", "A method invocation's local state and intermediate values."),
    step("Heap", "Create an object and hold a reference", "In the Java execution model, new creates an Order object on the shared heap. The local variable holds a reference to it. The reference and the object are different things.", "Order order = new Order();\norder.quantity = 2;", { artifact: "Compiled classes", process: "Running", stack: "placeOrder: order → #42", heap: "#42 Order { quantity: 2 }" }, "Reference", "A value used to access an object; not a copy of the object."),
    step("Heap", "A second reference reaches the same object", "Assigning order to another variable copies the reference. Updating the object through either reference is visible through the other. This does not create a second Order.", "Order alias = order;\nalias.quantity = 3;", { artifact: "Compiled classes", process: "Running", stack: "order → #42; alias → #42", heap: "#42 Order { quantity: 3 }" }, "Aliasing", "Two or more references reach the same object."),
    step("GC", "Return from the method", "The frame is removed. If no live reference elsewhere reaches this object, it can become eligible for garbage collection. Eligible does not mean immediately collected. Physical allocation can be optimized by the JVM.", "return; // no Order reference escapes in this example", { artifact: "Compiled classes", process: "Running", stack: "main()", heap: "#42 eligible; collection time unspecified" }, "Reachability", "Whether an object can still be reached from live roots."),
  ];
  return { nodes, frames };
}

export function startupTrace({ dependencyPresent = true } = {}) {
  const nodes = ["Launch", "Configuration", "Container", "Repository", "Service", "Controller", "Ready"];
  const frames = [];
  const state = { application: "Starting", beans: 0, dependencies: "Not wired", listener: "Not ready" };
  const add = (node, title, explanation, code, term, meaning) => frames.push(step(node, title, explanation, code, state, term, meaning));
  add("Launch", "Run the Spring Boot entry point", "The JVM calls main. SpringApplication begins bootstrapping the application context. This is startup work; no HTTP request is being processed yet.", "SpringApplication.run(ShopApplication.class, args);", "Bootstrap", "The work needed to make an application ready.");
  add("Configuration", "Read configuration and discover components", "Spring reads bean definitions and application settings. Boot auto-configuration uses conditions such as available classes, properties and existing beans. It does not create every possible component.", "@SpringBootApplication\nclass ShopApplication { /* main method */ }", "Auto-configuration", "Conditional configuration selected for the application's environment.");
  add("Container", "Create the application context", "The context manages bean creation, dependency wiring and lifecycle callbacks. The dependency order here is an example, not a guaranteed global startup sequence for all Spring applications.", "// Controller → Service → Repository", "Bean", "An object managed by the Spring container.");
  if (!dependencyPresent) {
    state.application = "Startup failed"; state.dependencies = "OrderRepository missing";
    add("Repository", "A required dependency is missing", "OrderService requires an OrderRepository, but this scenario provides none. Spring cannot construct the service. The application fails to become ready; an HTTP controller cannot repair a startup wiring problem.", "OrderService(OrderRepository repository) { ... }\n// UnsatisfiedDependencyException", "Constructor injection", "Required collaborators are supplied when an object is constructed.");
    return { nodes, frames };
  }
  state.beans = 1;
  add("Repository", "Prepare the repository bean", "With the appropriate JPA configuration, Spring Data supplies a repository proxy. It delegates persistence work; the database remains responsible for constraints and transaction rules.", "interface OrderRepository extends JpaRepository<Order, Long> {}", "Repository", "A boundary for accessing stored domain data.");
  state.beans = 2; state.dependencies = "Repository → Service";
  add("Service", "Inject the repository into the service", "The container supplies the repository to the constructor. A transactional service can be wrapped in a proxy. A call must cross the appropriate proxy boundary for proxy-based advice to run.", "@Service\nclass OrderService {\n  OrderService(OrderRepository repository) { ... }\n}", "Proxy", "An object that intercepts calls to add behavior around a target.");
  state.beans = 3; state.dependencies = "Repository → Service → Controller";
  add("Controller", "Inject the service into the controller", "The controller handles the HTTP boundary. It delegates business work to the service. A singleton bean is commonly shared by requests, so request-specific mutable state should not live in its fields.", "@RestController\nclass OrderController {\n  OrderController(OrderService service) { ... }\n}", "Singleton scope", "Normally one instance per bean definition per container.");
  state.application = "Ready"; state.listener = "Accepting requests";
  add("Ready", "The application is ready for traffic", "In this servlet-based example, an embedded web server accepts HTTP requests after startup completes. Readiness is different from compilation success and should reflect the dependencies your application actually needs.", "// ApplicationReadyEvent; readiness checks pass", "Readiness", "Whether this instance should receive application traffic.");
  return { nodes, frames };
}

export function requestTrace({ authenticated = true, quantity = 2, duplicate = false, transactional = true } = {}) {
  const nodes = ["Client", "Security", "Controller", "Service", "Repository", "Database", "Response"];
  const state = { stock: 10, orders: duplicate ? 1 : 0, pendingStock: "None", transaction: "Not started", sql: 0, status: "Pending" };
  const initial = { ...state };
  const frames = [];
  const add = (node, title, explanation, code, term, meaning) => frames.push(step(node, title, explanation, code, state, term, meaning));
  const finish = (status, title, explanation) => {
    state.status = status;
    add("Response", title, explanation, `HTTP ${status}`, "HTTP status", "The protocol-level outcome returned to the client.");
    return { nodes, frames, initial, final: { ...state }, status };
  };
  add("Client", "Send an order request", "Each run starts with 10 stock units and a fresh simulated database. You are tracing one request, not accumulating orders across runs.", `POST /api/orders\n{ "sku": "pen", "quantity": ${quantity} }`, "Request", "A method, URL, headers and optional body sent by a client.");
  add("Security", "Check access before the controller", "This scenario protects the endpoint. Authentication is checked in the security filter chain before Spring MVC invokes a controller.", authenticated ? "// Valid credentials; continue the filter chain" : "// Missing credentials; authentication entry point responds", "Authentication", "Establishing the identity used for this request.");
  if (!authenticated) return finish(401, "401 · Authentication required", "The filter chain stops the request. No controller, service, transaction or SQL operation ran. The scenario's security entry point produces this response; controller advice is not the default handler for filter failures.");
  add("Controller", "Convert and validate the request body", "Spring MVC uses message conversion for JSON and applies the configured validation. In this example, quantity must be a positive whole number before business work begins.", "create(@Valid @RequestBody CreateOrder body)", "Validation", "Checking that incoming values satisfy the endpoint's input contract.");
  if (!Number.isInteger(quantity) || quantity <= 0) return finish(400, "400 · Invalid quantity", "The body fails validation. No service or SQL operation ran. A configured controller advice maps the validation exception to this response.");
  state.transaction = transactional ? "Active" : "Separate repository transactions";
  add("Service", transactional ? "Open the service transaction" : "Enter the service without an outer transaction", transactional ? "The external call crosses the transactional service proxy. Both repository operations join one transaction, so they can succeed or fail together." : "There is no transaction spanning the complete business operation. In this scenario, each repository write method has its own transaction and can commit independently.", transactional ? "@Transactional\npublic Order place(CreateOrder input) { ... }" : "public Order place(CreateOrder input) { ... }", "Transaction", "A boundary that groups changes under commit and rollback rules.");
  state.sql = 1;
  add("Repository", "Read the available stock", "The repository reads 10 units from the database. This teaching model isolates transaction behavior; concurrent stock reservations also need appropriate locking or atomic updates.", "inventoryRepository.available(\"pen\"); // SELECT", "Repository", "The application's data-access boundary.");
  if (quantity > 10) {
    state.transaction = transactional ? "Rolled back" : "No writes";
    return finish(409, "409 · Not enough stock", "A domain check rejects the order before any write. The example maps an unchecked insufficient-stock exception to 409 Conflict.");
  }
  state.sql = 2;
  if (transactional) state.pendingStock = 10 - quantity;
  else state.stock = 10 - quantity;
  add("Database", "Reserve stock", transactional ? "The stock update has been flushed within the transaction. It is still uncommitted, so the durable stock shown here remains 10. Flushing SQL is not the same as committing." : "The stock repository's own transaction commits its update. Another later repository failure will not automatically undo this earlier commit.", "inventoryRepository.reserveAndFlush(\"pen\", quantity); // illustrative repository method", "Flush", "Sending pending changes as SQL inside a transaction; not committing it.");
  state.sql = 3;
  add("Database", duplicate ? "The unique constraint rejects the order" : "Write the order", duplicate ? "The reference already exists. An explicit flush exposes a database constraint failure, translated to an unchecked data-access exception in this example." : "The repository writes the order. It is not durable until its transaction commits. Exact SQL and flush timing depend on mappings and provider settings.", "orderRepository.saveAndFlush(order);", "Constraint", "A rule enforced by the database, such as uniqueness.");
  if (duplicate) {
    state.pendingStock = "None"; state.transaction = transactional ? "Rolled back" : "Order write rolled back; stock already committed";
    add("Service", transactional ? "Roll back both writes" : "The earlier stock change remains", transactional ? "The unchecked exception leaves the transactional service call. Under the default rollback rules, the transaction rolls back the stock update and failed order write together." : "Only the failed order write rolls back. Without an outer transaction, the earlier stock commit remains. A failure response does not by itself prove that no data changed.", transactional ? "// RuntimeException escapes proxy → rollback" : "// No shared transaction to undo the stock commit", "Rollback", "Reverting changes inside the transaction that is being rolled back.");
    return finish(409, "409 · Duplicate reference", transactional ? "The configured exception handler returns 409. Durable stock is unchanged and no new order exists." : "The configured exception handler returns 409, but durable stock has decreased. Restore the service transaction and replay to compare.");
  }
  state.stock = 10 - quantity; state.pendingStock = "None"; state.orders += 1; state.transaction = transactional ? "Committed" : "Repository writes committed separately";
  add("Service", "Commit the successful work", "The successful writes become durable according to the database's transaction guarantees. The controller can now return the created resource.", "// transaction interceptor commits after successful service return", "Commit", "Completing a transaction successfully so its changes are durable.");
  return finish(201, "201 · Order created", "The configured controller returns a JSON representation and Location header. ResponseEntity sets status and headers; a message converter serializes the response body.");
}
