import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let pool: pg.Pool;

/**
 * Initialise PostgreSQL connection pool and run schema.
 * Must be called once at startup before any repository is used.
 */
export async function initDb(): Promise<void> {
  if (pool) return;

  pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
  });

  // Run schema to ensure tables exist
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  await pool.query(schema);
}

/**
 * Return the singleton Pool instance.
 * Throws if initDb() has not been called.
 */
export function getPool(): pg.Pool {
  if (!pool) throw new Error('Database not initialised. Call initDb() first.');
  return pool;
}

/**
 * Gracefully close the pool (for shutdown / test teardown).
 */
export async function closeDb(): Promise<void> {
  if (pool) {
    await pool.end();
  }
}
