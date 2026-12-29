import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const api = spawn(
  process.execPath,
  [fileURLToPath(new URL("../server/auth-server.js", import.meta.url))],
  { cwd: projectRoot, stdio: "inherit" },
);
const vite = spawn(
  process.execPath,
  [
    fileURLToPath(new URL("../node_modules/vite/bin/vite.js", import.meta.url)),
    "--host",
    "127.0.0.1",
    "--strictPort",
  ],
  { cwd: projectRoot, stdio: "inherit" },
);
const children = [api, vite];
let stopping = false;

function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode === null && !child.killed) child.kill();
  }
  process.exitCode = exitCode;
}

for (const child of children) {
  child.on("error", (error) => {
    console.error("Could not start development service:", error);
    stop(1);
  });
  child.on("exit", (code) => {
    if (!stopping) {
      console.error(`Development service exited with code ${code ?? "unknown"}.`);
      stop(code || 1);
    }
  });
}

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
