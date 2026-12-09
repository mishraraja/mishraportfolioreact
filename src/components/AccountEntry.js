import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import GoogleAccount from "../learning/GoogleAccount";
import { useGoogleAuth } from "../learning/useGoogleAuth";
import { useDialogFocus } from "../hooks/useDialogFocus";
import { useLockBodyScroll } from "../hooks/useLockBodyScroll";
import "./AccountEntry.css";

export default function AccountEntry() {
  const { user } = useGoogleAuth();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  useDialogFocus(open, dialogRef, () => setOpen(false));
  useLockBodyScroll(open);

  return <>
    <button className="nav__account" type="button" aria-haspopup="dialog" aria-expanded={open} onClick={(event) => { event.currentTarget.focus(); setOpen(true); }}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></svg>
      <span>{user ? "Account" : "Sign in"}</span>
    </button>
    {open && createPortal(
      <div className="account-overlay" onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
        <div ref={dialogRef} className="account-dialog" role="dialog" aria-modal="true" aria-labelledby="account-dialog-title">
          <div className="account-dialog__header"><h2 id="account-dialog-title">Your account</h2><button type="button" aria-label="Close account" onClick={() => setOpen(false)}>Close <span aria-hidden="true">×</span></button></div>
          <GoogleAccount />
        </div>
      </div>, document.body
    )}
  </>;
}
