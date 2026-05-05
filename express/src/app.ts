import express from 'express';
import cors from 'cors';

import { errorHandler } from './middleware/errorHandler.js';
import accountRoutes from './routes/account.js';
import listItemRoutes from './routes/listItems.js';
import todoCategoryRoutes from './routes/todoCategories.js';
import todoPriorityRoutes from './routes/todoPriorities.js';
import todoTaskRoutes from './routes/todoTasks.js';

export function createApp(): express.Express {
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

  // ── Global error handler (must be last) ────────────────────────────
  app.use(errorHandler);

  return app;
}
