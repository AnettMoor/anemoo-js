import { getDb, saveDb } from '../database.js';
import type { TodoCategoryRow } from '../../types/index.js';

/** Helper: run a SELECT and return all matching rows. */
function queryAll(sql: string, params: unknown[] = []): TodoCategoryRow[] {
  const db = getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params as (string | number | null)[]);
  const rows: TodoCategoryRow[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as unknown as TodoCategoryRow);
  }
  stmt.free();
  return rows;
}

export function findAllByUserId(userId: string): TodoCategoryRow[] {
  return queryAll(
    'SELECT * FROM todo_categories WHERE userId = ? ORDER BY categorySort',
    [userId],
  );
}

export function findById(
  id: string,
  userId: string,
): TodoCategoryRow | undefined {
  const db = getDb();
  const stmt = db.prepare(
    'SELECT * FROM todo_categories WHERE id = ? AND userId = ?',
  );
  stmt.bind([id, userId]);
  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as TodoCategoryRow;
    stmt.free();
    return row;
  }
  stmt.free();
  return undefined;
}

export function create(cat: {
  id: string;
  userId: string;
  categoryName: string;
  categorySort: number;
  syncDt: string;
  tag: string;
}): void {
  const db = getDb();
  db.run(
    `INSERT INTO todo_categories (id, userId, categoryName, categorySort, syncDt, tag)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [cat.id, cat.userId, cat.categoryName, cat.categorySort, cat.syncDt, cat.tag],
  );
  saveDb();
}

export function update(
  id: string,
  userId: string,
  data: {
    categoryName: string;
    categorySort: number;
    syncDt: string;
    tag: string;
  },
): void {
  const db = getDb();
  db.run(
    `UPDATE todo_categories
        SET categoryName = ?, categorySort = ?, syncDt = ?, tag = ?
      WHERE id = ? AND userId = ?`,
    [data.categoryName, data.categorySort, data.syncDt, data.tag, id, userId],
  );
  saveDb();
}

export function remove(id: string, userId: string): boolean {
  const exists = findById(id, userId);
  if (!exists) return false;

  const db = getDb();
  db.run('DELETE FROM todo_categories WHERE id = ? AND userId = ?', [id, userId]);
  saveDb();
  return true;
}
