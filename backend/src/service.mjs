import express from "express";
import { connect, hosted } from "./db.mjs";
import { createApp } from "./app.mjs";

export const app = express();
let ready = null, failedAt = 0, lastFault = "";
const databaseMessage = hosted() ? "The service is temporarily unavailable. Please try again shortly." : "Local PostgreSQL is unavailable. Check your .env and start PostgreSQL, then try again.";
export async function handler() {
  if (!ready) {
    if (Date.now() - failedAt < 1500) throw Error(databaseMessage);
    ready = connect()
      .then(db => {
        console.log("[Database] PostgreSQL connected");
        return { db, route: createApp(db) };
      })
      .catch(err => {
        failedAt = Date.now();
        ready = null;
        const fault = err.code || err.message;
        if (fault !== lastFault) console.warn("[Database]", fault, hosted() ? "— check the Vercel environment variables." : "— check your local PostgreSQL service and .env.");
        lastFault = fault;
        throw err;
      });
  }
  return ready;
}
app.disable("x-powered-by");
app.get("/", (_req, res) => res.json({ service: "Exotic Car Care local API", health: "/api/health" }));
app.get("/api/health", async (_req, res) => {
  try {
    const { db } = await handler();
    await db.one("SELECT 1 AS ready");
    res.set("Cache-Control", "no-store").json({ api: true, database: true });
  } catch {
    res.set("Cache-Control", "no-store").status(503).json({ api: true, database: false, error: databaseMessage });
  }
});
app.use(async (req, res, next) => {
  if (!req.path.startsWith("/api/")) return res.status(404).json({ error: "Not found" });
  let service;
  try { service = await handler(); }
  catch { return res.set("Cache-Control", "no-store").status(503).json({ error: databaseMessage }); }
  return service.route(req, res, next);
});
export async function close() {
  const service = await ready?.catch(() => null);
  await service?.db.close().catch(() => {});
}
