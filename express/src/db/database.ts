// src/db/database.ts — lecture-aligned SQLite with better-sqlite3
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

//decare module scoped variable to hold db connecton
// Lazy initialization — the DB opens when getDb() is first called, not at import time.
// This lets tests set process.env.DB_PATH before the connection opens.
let db: Database.Database | null = null;

//function to get the database connection
export function getDb(): Database.Database {
  //if db doesnt exist, create it
  if (!db) {
    //creat db at path
    const dbPath = process.env.DB_PATH || 'task-api.db';
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL'); //concurrent reads and writes without locking entire database
    db.pragma('foreign_keys = ON'); //enforce foreign key constraints, sql has foreign keys off by default
  }
  return db;
}

//shut down db connection
export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}

//migration system, create/update tables when app starts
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

  // read applied migrations from db
  const applied = database
    .prepare('SELECT name FROM migrations')
    .all()
    .map((row: any) => row.name);

  // apply any new migrations from migrations/ directory
  //read migrations/ directory, filter .sql files, sort alphabetically so they run in order
  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();

  //loop through each migration file
  for (const file of files) {
    if (applied.includes(file)) continue; //skip if already applied

    //apply unapplied migration: read sql from file, execute it, record in db
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    database.exec(sql);
    database.prepare('INSERT INTO migrations (name) VALUES (?)').run(file);
    console.log(`Applied migration: ${file}`);
  }
}
