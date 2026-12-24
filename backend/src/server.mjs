import { app, handler, close } from "./service.mjs";

const port = 4000;
const server = app.listen(port, "127.0.0.1", () => {
  console.log("[API] http://127.0.0.1:" + port);
  // Bind the API first, even if PostgreSQL has not started yet.
  handler().catch(() => {});
});
for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => {
  server.close(async () => {
    await close();
    process.exit(0);
  });
});
