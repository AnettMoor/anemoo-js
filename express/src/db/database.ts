// src/db/database.ts — lecture-aligned SQLite with better-sqlite3
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Lazy initialization — the DB opens when getDb() is first called, not at import time.
// This lets tests set process.env.DB_PATH before the connection opens.
let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    const dbPath = process.env.DB_PATH || 'task-api.db';
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}

export function initializeDatabase(): void {
  const database = getDb();
  const migrationsDir = path.join(import.meta.dirname, 'migrations');

  // Create migrations tracking table
  database.exec(`
    CREATE TABLE IF NOT EXISTS migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      applied_at TEXT DEFAULT (datetime('now'))
    )
  `);

  // Read and apply pending migrations
  const applied = database
    .prepare('SELECT name FROM migrations')
    .all()
    .map((row: any) => row.name);

  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();

  for (const file of files) {
    if (applied.includes(file)) continue;

    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    database.exec(sql);
    database.prepare('INSERT INTO migrations (name) VALUES (?)').run(file);
    console.log(`Applied migration: ${file}`);
  }
}
