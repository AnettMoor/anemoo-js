import express from 'express';
import path from 'node:path';
import cors from 'cors';

import { errorHandler } from './middleware/errorHandler.js';
import accountRoutes from './routes/account.js';
import listItemRoutes from './routes/listItems.js';
import todoCategoryRoutes from './routes/todoCategories.js';
import todoPriorityRoutes from './routes/todoPriorities.js';
import todoTaskRoutes from './routes/todoTasks.js';

/**
 * @param frontendDir  Absolute or relative path to a built SPA directory.
 *                     When provided, Express will serve the static assets
 *                     and fall back to index.html for client-side routes.
 */
export function createApp(frontendDir?: string): express.Express {
  const app = express();

  // ── Global middleware ──────────────────────────────────────────────
  app.use(cors());
  app.use(express.json());

  // ── Health check ───────────────────────────────────────────────────
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // ── API v1 routes ──────────────────────────────────────────────────
  const v1 = '/api/v1';

  // Account (public)
  app.use(`${v1}/Account`, accountRoutes);

  // ListItems (apiKey-scoped, no JWT)
  app.use(`${v1}/ListItems`, listItemRoutes);

  // Todo resources (JWT-protected)
  app.use(`${v1}/TodoCategories`, todoCategoryRoutes);
  app.use(`${v1}/TodoPriorities`, todoPriorityRoutes);
  app.use(`${v1}/TodoTasks`, todoTaskRoutes);

  // ── Serve frontend SPA (when FRONTEND_DIR is set) ──────────────────
  if (frontendDir) {
    const absDir = path.resolve(frontendDir);
    // Serve static assets (JS, CSS, images, etc.)
    // `extensions` lets /login resolve to login.html (Next.js static export)
    app.use(express.static(absDir, { extensions: ['html'] }));
    // SPA fallback — any GET that didn't match an API route or static
    // file is served index.html so the client-side router can handle it.
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(absDir, 'index.html'));
    });
  }

  // ── Global error handler (must be last) ────────────────────────────
  app.use(errorHandler);

  return app;
}
