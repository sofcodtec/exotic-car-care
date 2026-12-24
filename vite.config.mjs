import { defineConfig } from "vite";
const proxy = {
  "/api": {
    target: "http://127.0.0.1:4000",
    changeOrigin: true,
    configure(server) {
      // Explicit JSON response when just the backend process is stopped.
      server.on("error", (_err, _req, res) => {
        if (res && !res.headersSent && typeof res.writeHead === "function") {
          res.writeHead(503, { "Content-Type": "application/json", "Cache-Control": "no-store" });
          res.end(JSON.stringify({ error: "Local API is unavailable. Start the backend and try again." }));
        }
      });
    }
  }
};
export default defineConfig({
  server: { host: "127.0.0.1", port: 5173, strictPort: true, proxy },
  preview: { host: "127.0.0.1", port: 4173, strictPort: true, proxy },
});
