import { createServer as createViteServer } from "vite";
import type { Express } from "express";
import type { Server } from "http";

export async function setupVite(app: Express, server: Server) {
  // Create Vite server in middleware mode using the existing config
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
    configFile: "./vite.config.ts",
  });

  // Use vite's connect instance as middleware
  app.use(vite.ssrFixStacktrace);
  app.use(vite.middlewares);

  return vite;
}