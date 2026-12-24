import pg from "pg";
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
export const derive = promisify(scrypt);
export const token = () => randomBytes(32).toString("hex");

// On Vercel the database is hosted, so a connection URL is required. Local runs ignore it.
export const hosted = (env = process.env) => !!env.VERCEL;
function hostedConfig(env) {
  const value = env.DATABASE_URL || env.POSTGRES_URL;
  if (!value) throw Error("Set DATABASE_URL in the Vercel project settings.");
  let url;
  try { url = new URL(value); } catch { throw Error("DATABASE_URL is not a valid PostgreSQL URL."); }
  if (!["postgres:", "postgresql:"].includes(url.protocol)) throw Error("DATABASE_URL is not a valid PostgreSQL URL.");
  return {
    host: url.hostname, port: Number(url.port || 5432),
    database: decodeURIComponent(url.pathname.slice(1)),
    user: decodeURIComponent(url.username), password: decodeURIComponent(url.password),
    // Always encrypt and verify the server certificate.
    ssl: { rejectUnauthorized: true }, connectionTimeoutMillis: 7000, idleTimeoutMillis: 5000,
    query_timeout: 15000, max: 5, allowExitOnIdle: true,
  };
}
export function localConfig(env = process.env) {
  const host = env.DB_HOST || "127.0.0.1";
  const database = env.DB_NAME || "exotic_car_care";
  const port = Number(env.DB_PORT || 5432);
  if (!["127.0.0.1", "localhost", "::1"].includes(host))
    throw Error("DB_HOST must be a loopback address. Hosted databases are not supported.");
  if (!/^[a-z][a-z0-9_]{0,62}$/.test(database) || ["postgres","template0","template1"].includes(database))
    throw Error("DB_NAME must be a dedicated local database name (lowercase letters, digits, underscores).");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error("Invalid DB_PORT.");
  // Supply all connection properties explicitly. Never read a connection URL or cloud credentials.
  return {
    host: host === "localhost" ? "127.0.0.1" : host,
    port, database, user: env.DB_USER || "postgres", password: env.DB_PASSWORD || "",
    ssl: false, connectionTimeoutMillis: 2500, idleTimeoutMillis: 5000,
    query_timeout: 6000, max: 5, allowExitOnIdle: true,
  };
}
async function openPool(config) {
  let pool = new pg.Pool(config);
  const monitor = (err) => console.warn("[PostgreSQL]", err.code || "connection lost");
  pool.on("error", monitor);
  try { await pool.query("SELECT 1"); }
  catch (err) {
    await pool.end().catch(() => {});
    if (err.code !== "3D000" || hosted()) throw err;
    // A new project may create its dedicated database. Never drop or reset any database.
    const maintenance = new pg.Client({ ...config, database: "postgres" });
    try {
      await maintenance.connect();
      try { await maintenance.query('CREATE DATABASE "' + config.database + '"'); }
      catch (e) { if (e.code !== "42P04") throw e; }
    } finally { await maintenance.end().catch(() => {}); }
    pool = new pg.Pool(config);
    pool.on("error", monitor);
    try { await pool.query("SELECT 1"); }
    catch (e) { await pool.end().catch(() => {}); throw e; }
  }
  return pool;
}
export async function connect() {
  const config = hosted() ? hostedConfig(process.env) : localConfig();
  const client = await openPool(config);
  const all = async (q, ...params) => (await client.query(q, params)).rows;
  const one = async (...args) => (await all(...args))[0];
  // Runs several statements as one unit; any error undoes all of them.
  async function tx(work) {
    const connection = await client.connect();
    const every = async (q, ...params) => (await connection.query(q, params)).rows;
    try {
      await connection.query("BEGIN");
      const result = await work({ all: every, one: async (...args) => (await every(...args))[0] });
      await connection.query("COMMIT");
      return result;
    } catch (err) {
      await connection.query("ROLLBACK").catch(() => {});
      throw err;
    } finally { connection.release(); }
  }
  async function seed(email, password, admin) {
    const salt = token();
    const data = admin ? null : { profile: { name: "Local Client", email, phone: "", address: "" }, cars: [], visits: [], history: [], version: 0 };
    return one(
      "INSERT INTO users(email,salt,hash,admin,data,role,store_id,name) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING RETURNING email",
      email, salt, await derive(password, salt, 64), admin, data ? JSON.stringify(data) : null,
      admin ? "super_admin" : "client", admin ? null : "main", admin ? "Super Admin" : "Local Client",
    );
  }
  try {
    // One implicit transaction: the lock stops parallel cold starts from migrating at the same time.
    await client.query("SELECT pg_advisory_xact_lock(720241);\n" + readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
    if (!(await one("SELECT 1 FROM users WHERE role='super_admin'"))) {
      const email = (process.env.ADMIN_EMAIL || "admin@exotic.local").trim().toLowerCase();
      const explicit = process.env.ADMIN_PASSWORD;
      // Vercel has no persistent disk on which to save a generated password.
      if (!explicit && hosted()) throw Error("Set ADMIN_PASSWORD (14–128 characters) in the Vercel project settings.");
      const password = explicit || randomBytes(18).toString("base64url");
      if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 14 || password.length > 128)
        throw Error("Check ADMIN_EMAIL and use an ADMIN_PASSWORD of 14–128 characters.");
      const inserted = await seed(email, password, true);
      if (!inserted && !(await one("SELECT 1 FROM users WHERE role='super_admin'"))) throw Error("The initial admin email is already in use by a customer account.");
      if (!explicit) {
        const dir = fileURLToPath(new URL("../../.local/", import.meta.url));
        mkdirSync(dir, { recursive: true, mode: 0o700 });
        writeFileSync(join(dir, "admin.txt"), "Email: " + email + "\nPassword: " + password + "\n", { mode: 0o600 });
        console.log("[Database] Initial admin credentials saved to .local/admin.txt");
      } else console.log("[Database] Initial admin account created from .env");
    }
    return { client, all, one, tx, seed, config, close: () => client.end() };
  } catch (err) {
    await client.end().catch(() => {});
    throw err;
  }
}
