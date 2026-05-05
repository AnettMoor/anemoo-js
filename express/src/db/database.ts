import initSqlJs, { type Database } from 'sql.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let db: Database;

/**
 * Initialise SQLite (sql.js / WASM).
 * Must be called once at startup (async) before any repository is used.
 */
export async function initDb(): Promise<void> {
  if (db) return;

  const dbPath = process.env.DB_PATH ?? './data/app.db';
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const SQL = await initSqlJs();

  // Load existing database file if it exists
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Enable foreign keys
  db.run('PRAGMA foreign_keys = ON');

  // Run schema
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  db.run(schema);

  // Persist to disk
  saveDb();
}

/**
 * Return the singleton database instance.
 * Throws if initDb() has not been called.
 */
export function getDb(): Database {
  if (!db) throw new Error('Database not initialised. Call initDb() first.');
  return db;
}

/**
 * Write the current in-memory database to disk.
 * Call this after every write operation to ensure persistence.
 */
export function saveDb(): void {
  const dbPath = process.env.DB_PATH ?? './data/app.db';
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
}
