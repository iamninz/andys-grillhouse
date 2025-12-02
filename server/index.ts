import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { seedAdminUser } from "./seed";
import { startInstagramRefreshScheduler } from "./instagram-refresh";
import path from "path";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Special routes for sitemap and robots.txt with proper content types
app.get('/sitemap.xml', (req, res) => {
  res.contentType('application/xml');
  res.sendFile(path.join(process.cwd(), 'public/sitemap.xml'));
});

app.get('/robots.txt', (req, res) => {
  res.contentType('text/plain');
  res.sendFile(path.join(process.cwd(), 'public/robots.txt'));
});

// Temporary routes for database downloads (REMOVE AFTER USE)
app.get('/db-backup', (req, res) => {
  res.download(path.join(process.cwd(), 'andys_grillhouse_backup.sql'));
});

app.get('/db-backup-compatible', (req, res) => {
  res.download(path.join(process.cwd(), 'andys_grillhouse_backup_compatible.sql'));
});

app.get('/db-schema', (req, res) => {
  res.download(path.join(process.cwd(), 'andys_grillhouse_schema.sql'));
});

app.use('/public', express.static('public'));
app.use('/assets', express.static('client/src/assets'));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Seed admin user for development
  await seedAdminUser();
  
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = 5000;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
    
    // Start the Instagram image refresh scheduler
    startInstagramRefreshScheduler();
  });
})();
