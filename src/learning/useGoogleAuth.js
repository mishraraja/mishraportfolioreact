import { useEffect, useState } from "react";
import { setProgressOwner } from "./progressStore";

const config = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};
export const authConfigured = Object.values(config).every(Boolean);
let service;
export async function authService() {
  if (!service) service = Promise.all([import("firebase/app"), import("firebase/auth")]).then(async ([app, auth]) => {
    const instance = app.getApps().length ? app.getApp() : app.initializeApp(config);
    // Restore accounts immediately. Only open the provider iframe for popup actions.
    const account = auth.initializeAuth(instance, { persistence: auth.browserLocalPersistence });
    if (process.env.REACT_APP_FIREBASE_EMULATORS === "true") {
      if (!["127.0.0.1", "localhost"].includes(window.location.hostname)) throw new Error("Emulators require localhost");
      auth.connectAuthEmulator(account, "http://127.0.0.1:9199", { disableWarnings: true });
    }
    return { ...auth, instance: account };
  }).catch((error) => { service = null; throw error; });
  return service;
}

// Every account surface observes the same Firebase instance, so signing in or
// out updates both the header and the learning page without a refresh.
export function useGoogleAuth() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!authConfigured) return undefined;
    let alive = true;
    let unsubscribe;
    authService().then((auth) => {
      if (!alive) return;
      unsubscribe = auth.onAuthStateChanged(auth.instance, (next) => {
        setProgressOwner(next?.uid || null);
        setUser(next); setReady(true);
      }, () => {
        setError("Sign-in could not load. Check your connection and reload this page.");
      });
    }).catch(() => {
      if (alive) setError("Sign-in could not load. Check your connection and reload this page.");
    });
    return () => { alive = false; unsubscribe?.(); };
  }, []);
  return { user, ready, error };
}
