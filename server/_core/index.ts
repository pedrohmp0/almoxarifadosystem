import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { COOKIE_NAME } from "../../shared/const.js";
import { registerOAuthRoutes } from "./oauth.js";
import { appRouter } from "../routers.js";
import { createContext } from "./context.js";
import { setupVite, serveStatic } from "./vite.js";

async function startServer() {
  const app = express();
  const server = createServer(app);

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  registerOAuthRoutes(app);

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Usa a porta definida pela variável de ambiente ou 3000 como fallback
  const port = parseInt(process.env.PORT || "3000", 10);

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
    console.log("🔍 DEBUG - Variáveis de ambiente:");
    console.log(
      "SUPABASE_URL:",
      process.env.SUPABASE_URL ? "✅ definida" : "❌ não definida"
    );
    console.log(
      "SUPABASE_SERVICE_ROLE_KEY:",
      process.env.SUPABASE_SERVICE_ROLE_KEY ? "✅ definida" : "❌ não definida"
    );
    console.log(
      "OAUTH_SERVER_URL:",
      process.env.OAUTH_SERVER_URL ? "✅ definida" : "❌ não definida"
    );
  });
}

startServer().catch(console.error);