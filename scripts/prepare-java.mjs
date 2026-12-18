import { copyFile, cp, mkdir } from "node:fs/promises";

const runtime = "node_modules/@live-codes/java-wasm";
const destination = "public/java-runtime/v1";
await mkdir(destination, { recursive: true });
await cp(runtime + "/dist", destination, { recursive: true });
for (const name of ["LICENSE", "THIRD-PARTY-NOTICES.md"]) {
  await copyFile(runtime + "/" + name, destination + "/" + name + ".txt");
}
