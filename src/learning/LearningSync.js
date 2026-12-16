import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useGoogleAuth } from "./useGoogleAuth";
import { rememberLearning, setSyncRetry, setSyncState } from "./progressStore";

export default function LearningSync() {
  const { user } = useGoogleAuth();
  const location = useLocation();
  useEffect(() => {
    if (!user) return undefined;
    let alive = true, stop;
    let connecting = false;
    const connect = async () => {
      if (!alive || connecting || stop) return;
      connecting = true;
      try {
        const [cloud, sync] = await Promise.all([import("./cloudProgress"), import("./progressSync")]);
        const service = await cloud.cloudProgressService();
        if (alive) stop = sync.startProgressSync(user.uid, service);
      } catch { if (alive) setSyncState("error"); }
      finally { connecting = false; }
    };
    setSyncRetry(connect);
    window.addEventListener("online", connect);
    connect();
    return () => { alive = false; stop?.(); window.removeEventListener("online", connect); };
  }, [user]);
  useEffect(() => {
    if (!/^\/(java|dsa|gate)\//.test(location.pathname)) return undefined;
    if (location.pathname === "/java/simulator") return undefined;
    // Let the route's title hook finish before recording its human-readable name.
    const timer = setTimeout(() => rememberLearning(location.pathname + location.hash, document.title.split(" | ")[0]), 0);
    return () => clearTimeout(timer);
  }, [location.pathname, location.hash, user]);
  return null;
}
