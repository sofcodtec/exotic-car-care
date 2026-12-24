import { connect } from "./db.mjs";
try {
  const db = await connect();
  console.log("Local database ready:", db.config.database, "on", db.config.host + ":" + db.config.port);
  await db.close();
} catch (err) {
  console.error("Database setup failed:", err.code || err.message, "— verify your PostgreSQL service and .env.");
  process.exitCode = 1;
}
