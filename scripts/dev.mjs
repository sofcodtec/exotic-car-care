import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const preview = process.argv.includes("--preview");
let stopping = false;
const jobs = new Map();
function start(name, args) {
  const child = spawn(process.execPath, args, { cwd: root, stdio: "inherit", env: process.env });
  jobs.set(name, child);
  child.on("error", err => console.error("[" + name + "]", err.message));
  child.once("exit", (code, signal) => {
    jobs.delete(name);
    if (stopping) return;
    if (name === "API") {
      console.warn("[API] Stopped. Website is still running; start the API separately with npm run backend.");
    } else {
      console.error("[Frontend] stopped", code ?? signal);
      shutdown(code || 1);
    }
  });
}
function shutdown(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of jobs.values()) child.kill("SIGTERM");
  if (!jobs.size) process.exit(code);
  const poll = setInterval(() => { if (!jobs.size) { clearInterval(poll); process.exit(code); } }, 100);
  setTimeout(() => process.exit(code), 5000).unref();
}
for (const signal of ["SIGINT","SIGTERM"]) process.once(signal, () => shutdown());
start("API", ["--env-file-if-exists=.env", "backend/src/server.mjs"]);
start("Frontend", ["node_modules/vite/bin/vite.js", ...(preview ? ["preview"] : [])]);
console.log("[Local project] Website, customer portal and admin share one frontend at http://127.0.0.1:" + (preview ? "4173" : "5173"));
