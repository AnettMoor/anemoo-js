import { beforeAll, afterAll } from 'vitest';
import { initDb, closeDb, getPool } from '../db/database.js';

// Ensure DATABASE_URL is set for tests
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/todo_app_test';
}

// Set default env vars for JWT
process.env.JWT_SECRET = 'test-secret-at-least-32-characters-long!!';
process.env.JWT_EXPIRES_IN = '15m';
process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS = '7';

beforeAll(async () => {
  await initDb();
});

afterAll(async () => {
  // Clean up all test data
  const pool = getPool();
  await pool.query('DROP TABLE IF EXISTS todo_tasks CASCADE');
  await pool.query('DROP TABLE IF EXISTS todo_priorities CASCADE');
  await pool.query('DROP TABLE IF EXISTS todo_categories CASCADE');
  await pool.query('DROP TABLE IF EXISTS list_items CASCADE');
  await pool.query('DROP TABLE IF EXISTS refresh_tokens CASCADE');
  await pool.query('DROP TABLE IF EXISTS users CASCADE');
  await closeDb();
});
