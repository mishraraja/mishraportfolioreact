import { useEffect, useRef, useState, Suspense } from "react";

/** Load below-the-fold tools when approached, with an eager fallback for
 * browsers without IntersectionObserver and visitors following anchor links.
 */
export function DeferredSection({ id, label, children }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) { setReady(true); return undefined; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setReady(true); observer.disconnect(); }
    // Start the last panel during the API walkthrough, before Contact is visible.
    }, { rootMargin: id === "github" ? "600px 0px " + (window.innerHeight * 4) + "px" : "600px" });
    function checkAnchor() {
      const destination = window.location.hash.slice(1);
      // A direct jump to Contact can skip both intersection regions entirely.
      if (destination === id || destination === "contact" || destination === "github") {
        setReady(true);
        observer.disconnect();
      }
    }
    observer.observe(ref.current);
    checkAnchor();
    window.addEventListener("hashchange", checkAnchor);
    return () => {
      window.removeEventListener("hashchange", checkAnchor);
      observer.disconnect();
    };
  }, [id]);
  const placeholder = (
    <section id={id} className="section deferred-section" aria-label={label}>
      <div className="container">
        <p className="eyebrow">{label}</p>
        <p role="status">Loading {label.toLowerCase()}...</p>
      </div>
    </section>
  );
  return <div ref={ref}>{ready ? <Suspense fallback={placeholder}>{children}</Suspense> : placeholder}</div>;
}
