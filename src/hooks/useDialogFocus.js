import { useEffect, useRef } from "react";

export function useDialogFocus(open, dialogRef, onClose, openerRef) {
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!open || !dialogRef.current) return undefined;
    const dialog = dialogRef.current;
    const opener = openerRef?.current || document.activeElement;
    const selector = 'button:not(:disabled), a[href], input, textarea, summary, [tabindex="0"]';
    const controls = () => [...dialog.querySelectorAll(selector)].filter((element) =>
      !element.closest('details:not([open])') || element.tagName === "SUMMARY"
    );
    if (!dialog.contains(document.activeElement)) controls()[0]?.focus({ preventScroll: true });
    function keys(event) {
      if (!dialog.contains(event.target)) return;
      // React delegates descendant key handlers to its root. Handle containment
      // at document level, after those handlers but before global shortcuts.
      event.stopPropagation();
      if (event.key === "Escape") { event.preventDefault(); closeRef.current(); }
      if (event.key !== "Tab") return;
      const available = controls();
      const first = available[0], last = available[available.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
    document.addEventListener("keydown", keys);
    return () => {
      document.removeEventListener("keydown", keys);
      if (opener?.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
      else document.querySelector('.dock button[aria-label="Open terminal"]')?.focus({ preventScroll: true });
    };
  }, [open, dialogRef, openerRef]);
}
