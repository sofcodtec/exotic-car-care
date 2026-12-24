import { randomBytes } from "node:crypto";
import pg from "pg";
import { localConfig } from "../backend/src/db.mjs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
export const root = fileURLToPath(new URL("../", import.meta.url));
export const databaseName = () => "ecc_test_" + randomBytes(8).toString("hex");
export async function dropTestDatabase(name) {
  if (!/^ecc_test_[a-f0-9]{16}$/.test(name)) throw Error("Refusing to drop a non-test database");
  const connection = new pg.Client({ ...localConfig({ ...process.env, DB_NAME: name }), database: "postgres" });
  try {
    await connection.connect();
    await connection.query('DROP DATABASE IF EXISTS "' + name + '" WITH (FORCE)');
  } finally { await connection.end().catch(() => {}); }
}
export const start = (args, env = {}) => spawn(process.execPath, args, { cwd: root, env: { ...process.env, ...env }, stdio: "inherit" });
export async function stop(child) {
  if (!child || child.exitCode !== null || child.signalCode) return;
  await new Promise(resolve => { child.once("exit", resolve); child.kill("SIGTERM"); });
}
export async function wait(url, check = r => r.ok) {
  for (let i = 0; i < 100; i++) {
    try { if (check(await fetch(url))) return; } catch {}
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  throw Error("Service unavailable: " + url);
}
