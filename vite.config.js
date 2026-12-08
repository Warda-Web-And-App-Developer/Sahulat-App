import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
        ws: true,
        configure: (proxy) => {
          proxy.on("error", (err, req, res) => {
            if (err?.code === "ECONNRESET" || err?.code === "EPIPE" || err?.code === "ECONNABORTED") {
              if (res && typeof res.writeHead === "function" && !res.headersSent) {
                try {
                  res.writeHead(204);
                } catch {}
              }
              if (res && typeof res.end === "function" && !res.writableEnded) {
                try {
                  res.end();
                } catch {}
              }
              return;
            }
            console.error("[vite proxy error]:", err?.message || err);
          });

          proxy.on("proxyReq", (proxyReq, req) => {
            req.on("aborted", () => {
              proxyReq.destroy();
            });
            req.on("close", () => {
              if (req.url?.includes("/notifications/stream")) {
                proxyReq.destroy();
              }
            });
          });
        },
      },
    },
  },
});