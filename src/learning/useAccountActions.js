import { useState } from "react";
import { authConfigured, authService } from "./useGoogleAuth";
import { clearAccountCache } from "./progressStore";

export function useAccountActions() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function run(action) {
    if (busy) return false;
    setBusy(true); setMessage("");
    try {
      if (!authConfigured) throw new Error("unavailable");
      const auth = await authService();
      if (action === "signIn") {
        await auth.setPersistence(auth.instance, auth.browserLocalPersistence);
        const provider = new auth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        await auth.signInWithPopup(auth.instance, provider);
      } else if (action === "delete") {
        const user = auth.instance.currentUser;
        await auth.reauthenticateWithPopup(user, new auth.GoogleAuthProvider());
        const { cloudProgressService } = await import("./cloudProgress");
        const cloud = await cloudProgressService();
        await cloud.remove(user.uid);
        await auth.deleteUser(user);
        clearAccountCache(user.uid);
      } else {
        await auth.signOut(auth.instance);
      }
      return true;
    } catch (error) {
      if (["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(error.code)) return false;
      setMessage(error.code === "auth/popup-blocked" ? "Allow popups to sign in with Google." :
        error.code === "auth/requires-recent-login" ? "Sign in again before deleting your account." :
        action === "signIn" ? "Sign-in is temporarily unavailable. Please try again." : "Something went wrong. Please try again.");
      return false;
    } finally { setBusy(false); }
  }

  return { busy, message, signIn: () => run("signIn"), signOut: () => run("signOut"), deleteAccount: () => run("delete") };
}
