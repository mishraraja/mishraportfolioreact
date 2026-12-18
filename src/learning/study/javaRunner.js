// One disposable worker per run. The pinned runtime exposes init/run messages.
// Keep a handle from the start so cancellation also stops the compiler download.
export function runJava(source, input, onMessage) {
  const base = new URL("/java-runtime/v1/", location.origin);
  const worker = new Worker(new URL("worker-java.js", base));
  let finished = false;
  let timer;
  function finish(message) {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    worker.terminate();
    if (message) onMessage(message);
  }
  const timeout = ms => {
    clearTimeout(timer);
    timer = setTimeout(() => finish({ error: "Time limit reached. Check for a loop or a slow connection." }), ms);
  };
  worker.onerror = () => finish({ error: "The compiler could not start. Check your connection and browser support for WebAssembly GC." });
  worker.onmessage = ({ data }) => {
    if (data.type === "initialized") {
      timeout(20000);
      worker.postMessage({ cmd: "run", source, input, mainClass: "Main", platform: "posix" });
    } else if (data.type === "init-error") {
      finish({ error: "Compiler unavailable. Use a current browser with WebAssembly GC and an internet connection." });
    } else if (data.type === "result") {
      finish({ output: String(data.stdout || ""), error: data.ok ? "" : String(data.stderr || data.error || "Java execution failed.") });
    }
  };
  timeout(45000);
  worker.postMessage({ cmd: "init", baseUrl: new URL("teavm/", base).href, persistFiles: false });
  return () => finish();
}
