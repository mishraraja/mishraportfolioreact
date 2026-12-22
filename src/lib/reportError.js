const reported = new Set();

export function reportError(kind) {
  if (location.origin !== "https://rajamishra.me" || reported.has(kind)) return;
  reported.add(kind);
  const area = location.pathname.match(/^\/(java|gate|dsa|learning|engineering)(?:\/|$)/)?.[1] || "portfolio";
  fetch("/api/client-error", {
    method: "POST", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true,
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, area }),
  }).catch(() => {});
}
