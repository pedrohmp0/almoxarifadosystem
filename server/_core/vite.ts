import express from "express";
import fs from "fs";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config.js"; // ajuste se necessário

export async function setupVite(app, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);

  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}

export function serveStatic(app) {
  // Em produção, os arquivos estáticos estão em dist/public
  // O __dirname atual é dist/server, então precisamos subir um nível para chegar em dist e depois public
  const distPath = path.resolve(import.meta.dirname, "..", "public");

  console.log("[serveStatic] Tentando servir arquivos de:", distPath);
  console.log("[serveStatic] O diretório existe?", fs.existsSync(distPath));

  if (!fs.existsSync(distPath)) {
    console.error(
      `[serveStatic] ERRO: Diretório não encontrado: ${distPath}`
    );
    // Fallback: tenta o caminho antigo para depuração
    const fallbackPath = path.resolve(import.meta.dirname, "public");
    console.log("[serveStatic] Tentando fallback:", fallbackPath);
    if (fs.existsSync(fallbackPath)) {
      console.log("[serveStatic] Fallback encontrado! Usando ele.");
      app.use(express.static(fallbackPath));
      app.use("*", (_req, res) => {
        res.sendFile(path.resolve(fallbackPath, "index.html"));
      });
      return;
    }
  } else {
    app.use(express.static(distPath));
    app.use("*", (_req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }
}