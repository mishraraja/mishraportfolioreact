import { defineConfig, loadEnv, transformWithOxc } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";

const deployment = JSON.parse(readFileSync(new URL("./vercel.json", import.meta.url), "utf8"));
const securityHeaders = Object.fromEntries(deployment.headers.find((rule) => rule.source === "/(.*)").headers.map(({ key, value }) => [key, value]));

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "REACT_APP_");
  // Preserve the existing public Firebase settings. Server credentials are never
  // included in this allowlist or exposed to the client build.
  const publicKeys = ["API_KEY", "AUTH_DOMAIN", "PROJECT_ID", "APP_ID"];
  const define = Object.fromEntries(publicKeys.map((key) => {
    const name = "REACT_APP_FIREBASE_" + key;
    return ["process.env." + name, JSON.stringify(env[name] || "")];
  }));
  // Emulator wiring is available only to the local development server. It is
  // folded out of every production build, even if an env var was left set.
  define["process.env.REACT_APP_FIREBASE_EMULATORS"] = JSON.stringify(command === "serve" && env.REACT_APP_FIREBASE_EMULATORS === "true" ? "true" : "false");
  return {
    define,
    plugins: [
      {
        name: "project-jsx",
        enforce: "pre",
        transform(code, id) {
          if (!/\/src\/.*\.js$/.test(id.replaceAll("\\", "/"))) return;
          return transformWithOxc(code, id, {
            lang: "jsx",
            jsx: { runtime: "automatic", development: command === "serve" },
          });
        },
      },
      react(),
    ],
    build: {
      outDir: "build",
      manifest: true,
      // Keep React cacheable across content and route updates.
      rolldownOptions: {
        output: { codeSplitting: { groups: [
          { name: "react-runtime", test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
        ] } },
      },
    },
    optimizeDeps: {
      entries: ["index.html"],
      rolldownOptions: { moduleTypes: { ".js": "jsx" } },
    },
    server: { host: "127.0.0.1", port: 3000, headers: securityHeaders },
  };
});
