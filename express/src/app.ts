// src/app.ts — lecture-aligned final version
import express from 'express';
import cors from 'cors';
import tasksRouter from './routes/tasks.js';
import categoriesRouter from './routes/categories.js';
import accountRouter from './routes/account.js';
import todoCategoriesRouter from './routes/todoCategories.js';
import todoTasksRouter from './routes/todoTasks.js';
import todoPrioritiesRouter from './routes/todoPriorities.js';
import { authenticate } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Fix #13: Logging middleware — runs for every request (lecture pattern)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.url} ${res.statusCode} ${ms}ms`);
  });
  next();
});

// Fix #15: express.json with 1mb limit (lecture pattern)
app.use(express.json({ limit: '1mb' }));

// Fix #14: CORS with origin and credentials (lecture pattern)
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173'],
  credentials: true,
}));

app.use(express.static('public'));

// Public routes (Fix #8: lowercase paths)
app.use('/api/v1/account', accountRouter);

// Protected routes (Fix #8: lowercase paths)
app.use('/api/v1/tasks', authenticate, tasksRouter);
app.use('/api/v1/categories', authenticate, categoriesRouter);

// Frontend-compatible routes (PascalCase — used by Vue/React frontends)
app.use('/api/v1/TodoCategories', authenticate, todoCategoriesRouter);
app.use('/api/v1/TodoTasks', authenticate, todoTasksRouter);
app.use('/api/v1/TodoPriorities', authenticate, todoPrioritiesRouter);

// Fix #16: JSON 404 for unmatched API routes (before error handler)
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Endpoint not found' });
});

app.use(errorHandler);

export default app;
