import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import GoogleAccount, { AccountAvatar } from "../learning/GoogleAccount";
import { authConfigured, useGoogleAuth } from "../learning/useGoogleAuth";
import { useAccountActions } from "../learning/useAccountActions";
import { useDialogFocus } from "../hooks/useDialogFocus";
import { useLockBodyScroll } from "../hooks/useLockBodyScroll";
import "./AccountEntry.css";

export default function AccountEntry() {
  const { user, ready, error } = useGoogleAuth();
  const { busy, message, signIn } = useAccountActions();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const profileOpen = open && !!user;
  useDialogFocus(profileOpen, dialogRef, () => setOpen(false));
  useLockBodyScroll(profileOpen);

  return <>
    <button className="nav__account" type="button" disabled={busy || (authConfigured && !ready && !error)} aria-busy={busy} aria-haspopup={user ? "dialog" : undefined} aria-expanded={user ? profileOpen : undefined} onClick={(event) => { event.currentTarget.focus(); if (user) setOpen(true); else { setOpen(false); signIn(); } }}>
      {user && <AccountAvatar user={user} />}
      <span>{user ? "Profile" : "Sign in"}</span>
    </button>
    {message && <p className="account-feedback" role="status">{message}</p>}
    {profileOpen && createPortal(
      <div className="account-overlay" onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
        <div ref={dialogRef} className="account-dialog" role="dialog" aria-modal="true" aria-labelledby="account-dialog-title">
          <div className="account-dialog__header"><h2 id="account-dialog-title">Profile</h2><button type="button" aria-label="Close profile" onClick={() => setOpen(false)}><span aria-hidden="true">×</span></button></div>
          <GoogleAccount embedded initialUser={user} />
        </div>
      </div>, document.body
    )}
  </>;
}
