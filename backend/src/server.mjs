import express from "express";
import { connect } from "./db.mjs";
import { createApp } from "./app.mjs";

const port = 4000;
const app = express();
let ready = null, failedAt = 0, lastFault = "";
const databaseMessage = "Local PostgreSQL is unavailable. Check your .env and start PostgreSQL, then try again.";
async function handler() {
  if (!ready) {
    if (Date.now() - failedAt < 1500) throw Error(databaseMessage);
    ready = connect()
      .then(db => {
        console.log("[Database] Local PostgreSQL connected");
        return { db, route: createApp(db) };
      })
      .catch(err => {
        failedAt = Date.now();
        ready = null;
        const fault = err.code || err.message;
        if (fault !== lastFault) console.warn("[Database]", fault, "— check your local PostgreSQL service and .env.");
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
const server = app.listen(port, "127.0.0.1", () => {
  console.log("[API] http://127.0.0.1:" + port);
  // Bind the API first, even if PostgreSQL has not started yet.
  handler().catch(() => {});
});
for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => {
  server.close(async () => {
    const service = await ready?.catch(() => null);
    await service?.db.close().catch(() => {});
    process.exit(0);
  });
});
