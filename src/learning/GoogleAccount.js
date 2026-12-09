import { useId, useState } from "react";
import { authConfigured, authService, useGoogleAuth } from "./useGoogleAuth";
import "./GoogleAccount.css";

export default function GoogleAccount() {
  const { user, ready, error } = useGoogleAuth();
  const headingId = useId();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function signIn() {
    setBusy(true); setMessage("");
    try {
      const auth = await authService();
      await auth.setPersistence(auth.instance, auth.browserSessionPersistence);
      const provider = new auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await auth.signInWithPopup(auth.instance, provider);
    } catch (error) {
      setMessage(error.code === "auth/popup-closed-by-user" ? "Sign-in cancelled. You can continue without an account." : error.code === "auth/popup-blocked" ? "Allow the sign-in popup and try again." : "Google sign-in is unavailable. You can continue using the learning tools without it.");
    } finally { setBusy(false); }
  }
  async function leave(remove = false) {
    setBusy(true); setMessage("");
    try {
      const auth = await authService();
      if (remove) await auth.deleteUser(auth.instance.currentUser);
      else await auth.signOut(auth.instance);
      setMessage(remove ? "Your sign-in account was deleted. This browser's learning progress is unchanged." : "Signed out. This browser's learning progress is unchanged.");
    } catch (error) {
      setMessage(error.code === "auth/requires-recent-login" ? "Sign out, sign in again, then retry deleting your account." : "The action failed. Check your connection and try again.");
    } finally { setBusy(false); }
  }
  return (
    <section className="learning-card google-account" aria-labelledby={headingId}>
      <h2 id={headingId}>Google sign-in</h2>
      <p>Sign-in is optional. Progress stays in this browser and is shared by anyone using this browser profile. It is not linked to your Google account or synced between devices.</p>
      {!authConfigured ? <p>Google sign-in is not available yet. You can use every learning tool without signing in.</p> : user ? <>
        <p>Signed in as {user.displayName || user.email}.</p>
        <div className="learning-actions"><button disabled={busy} onClick={() => leave()}>Sign out</button>
          <details><summary>Delete sign-in account</summary><p>This removes your account from this site's authentication service. It does not delete your Google account or local progress.</p><button disabled={busy} onClick={() => leave(true)}>Confirm account deletion</button></details></div>
      </> : <button disabled={busy || !ready} onClick={signIn}>{busy ? "Opening Google…" : "Sign in with Google"}</button>}
      <p className="learning-note">When enabled, Google and Firebase handle sign-in and store basic account information. This site does not request Gmail, Drive or Calendar access. The sign-in session lasts for this browser tab's session.</p>
      {(message || error) && <p role="status">{message || error}</p>}
    </section>
  );
}
