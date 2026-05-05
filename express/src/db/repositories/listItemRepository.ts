import { getDb, saveDb } from '../database.js';
import type { ListItemRow } from '../../types/index.js';

/** Helper: run a SELECT and return all matching rows. */
function queryAll(sql: string, params: unknown[] = []): ListItemRow[] {
  const db = getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params as (string | number | null)[]);
  const rows: ListItemRow[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as unknown as ListItemRow);
  }
  stmt.free();
  return rows;
}

export function findAllByApiKey(
  apiKey: string,
  completed?: boolean,
): ListItemRow[] {
  if (completed === undefined) {
    return queryAll('SELECT * FROM list_items WHERE apiKey = ?', [apiKey]);
  }
  return queryAll(
    'SELECT * FROM list_items WHERE apiKey = ? AND completed = ?',
    [apiKey, completed ? 1 : 0],
  );
}

export function findById(
  id: string,
  apiKey: string,
): ListItemRow | undefined {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM list_items WHERE id = ? AND apiKey = ?');
  stmt.bind([id, apiKey]);
  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as ListItemRow;
    stmt.free();
    return row;
  }
  stmt.free();
  return undefined;
}

export function create(item: {
  id: string;
  apiKey: string;
  description: string;
  completed: number;
}): void {
  const db = getDb();
  db.run(
    `INSERT INTO list_items (id, apiKey, description, completed)
     VALUES (?, ?, ?, ?)`,
    [item.id, item.apiKey, item.description, item.completed],
  );
  saveDb();
}

export function update(
  id: string,
  apiKey: string,
  data: { description: string; completed: number },
): void {
  const db = getDb();
  db.run(
    `UPDATE list_items SET description = ?, completed = ?
     WHERE id = ? AND apiKey = ?`,
    [data.description, data.completed, id, apiKey],
  );
  saveDb();
}

export function remove(id: string, apiKey: string): boolean {
  const db = getDb();
  // Check if it exists first
  const exists = findById(id, apiKey);
  if (!exists) return false;

  db.run('DELETE FROM list_items WHERE id = ? AND apiKey = ?', [id, apiKey]);
  saveDb();
  return true;
}
