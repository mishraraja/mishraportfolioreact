import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

import RecoveryBoundary from "./components/RecoveryBoundary";
import { reportError } from "./lib/reportError";

window.addEventListener("error", () => reportError("script"));
window.addEventListener("unhandledrejection", () => reportError("promise"));

const root = createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <RecoveryBoundary><App /></RecoveryBoundary>
  </React.StrictMode>
);
