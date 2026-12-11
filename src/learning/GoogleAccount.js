import { useId } from "react";
import { authConfigured, useGoogleAuth } from "./useGoogleAuth";
import { useAccountActions } from "./useAccountActions";
import { AccountProgress } from "./ProgressSummary";
import "./GoogleAccount.css";

function memberSince(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

export function AccountAvatar({ user }) {
  const name = user.displayName || user.email || "Member";
  return <span className="account-avatar" aria-hidden="true">
    <span>{name.trim().charAt(0).toUpperCase()}</span>
    {user.photoURL && <img key={user.photoURL} src={user.photoURL} alt="" referrerPolicy="no-referrer" onError={(event) => { event.currentTarget.hidden = true; }} />}
  </span>;
}

export default function GoogleAccount({ embedded = false, initialUser = null }) {
  const { user: currentUser, ready, error } = useGoogleAuth();
  const user = ready ? currentUser : initialUser;
  const headingId = useId();
  const { busy, message, signIn, signOut, deleteAccount } = useAccountActions();
  const joined = memberSince(user?.metadata?.creationTime);

  return <section className="learning-card google-account" aria-label={embedded ? "Profile details" : undefined} aria-labelledby={embedded ? undefined : headingId}>
    {!embedded && <h2 id={headingId}>{user ? "Profile" : "Account"}</h2>}
    {user ? <>
      <div className="account-identity"><AccountAvatar user={user} /><div><h3>{user.displayName || "Member"}</h3>{user.email && <p>{user.email}</p>}</div></div>
      <dl className="account-details">
        {joined && <div><dt>Member since</dt><dd>{joined}</dd></div>}
        <div><dt>Sign-in method</dt><dd>Google</dd></div>
      </dl>
      <AccountProgress />
      <button type="button" className="account-signout" disabled={busy} onClick={signOut}>Sign out</button>
      <details className="account-delete"><summary>Delete account</summary><p>Permanently delete your portfolio account?</p><button type="button" disabled={busy} onClick={deleteAccount}>Confirm account deletion</button></details>
    </> : <button type="button" disabled={busy || (authConfigured && !ready && !error)} onClick={signIn}>{busy ? "Signing in…" : "Sign in with Google"}</button>}
    {message && <p role="status">{message}</p>}
  </section>;
}
