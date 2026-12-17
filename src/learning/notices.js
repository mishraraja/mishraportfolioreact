import { useSyncExternalStore } from "react";
import { progressOwner } from "./progressStore";

let lastNotice;
const listeners = new Set();
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export function notify(message, icon = "✨") {
  lastNotice = { owner:progressOwner(), message, icon };
  listeners.forEach(listener => listener());
}
function current() {
  return lastNotice?.owner === progressOwner() ? lastNotice : null;
}
export const useLatestNotice = () => useSyncExternalStore(subscribe, current, current);
