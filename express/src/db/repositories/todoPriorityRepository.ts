import { getDb, saveDb } from '../database.js';
import type { TodoPriorityRow } from '../../types/index.js';

/** Helper: run a SELECT and return all matching rows. */
function queryAll(sql: string, params: unknown[] = []): TodoPriorityRow[] {
  const db = getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params as (string | number | null)[]);
  const rows: TodoPriorityRow[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as unknown as TodoPriorityRow);
  }
  stmt.free();
  return rows;
}

export function findAllByUserId(userId: string): TodoPriorityRow[] {
  return queryAll(
    'SELECT * FROM todo_priorities WHERE userId = ? ORDER BY prioritySort',
    [userId],
  );
}

export function findById(
  id: string,
  userId: string,
): TodoPriorityRow | undefined {
  const db = getDb();
  const stmt = db.prepare(
    'SELECT * FROM todo_priorities WHERE id = ? AND userId = ?',
  );
  stmt.bind([id, userId]);
  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as TodoPriorityRow;
    stmt.free();
    return row;
  }
  stmt.free();
  return undefined;
}

export function create(p: {
  id: string;
  userId: string;
  priorityName: string;
  prioritySort: number;
  syncDt: string;
  tag: string;
}): void {
  const db = getDb();
  db.run(
    `INSERT INTO todo_priorities (id, userId, priorityName, prioritySort, syncDt, tag)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [p.id, p.userId, p.priorityName, p.prioritySort, p.syncDt, p.tag],
  );
  saveDb();
}

export function update(
  id: string,
  userId: string,
  data: {
    priorityName: string;
    prioritySort: number;
    syncDt: string;
    tag: string;
  },
): void {
  const db = getDb();
  db.run(
    `UPDATE todo_priorities
        SET priorityName = ?, prioritySort = ?, syncDt = ?, tag = ?
      WHERE id = ? AND userId = ?`,
    [data.priorityName, data.prioritySort, data.syncDt, data.tag, id, userId],
  );
  saveDb();
}

export function remove(id: string, userId: string): boolean {
  const exists = findById(id, userId);
  if (!exists) return false;

  const db = getDb();
  db.run('DELETE FROM todo_priorities WHERE id = ? AND userId = ?', [id, userId]);
  saveDb();
  return true;
}
