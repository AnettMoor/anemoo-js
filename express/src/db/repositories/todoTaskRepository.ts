import { getDb, saveDb } from '../database.js';
import type { TodoTaskRow } from '../../types/index.js';

/** Helper: run a SELECT and return all matching rows. */
function queryAll(sql: string, params: unknown[] = []): TodoTaskRow[] {
  const db = getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params as (string | number | null)[]);
  const rows: TodoTaskRow[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as unknown as TodoTaskRow);
  }
  stmt.free();
  return rows;
}

export function findAllByUserId(userId: string): TodoTaskRow[] {
  return queryAll(
    'SELECT * FROM todo_tasks WHERE userId = ? ORDER BY taskSort',
    [userId],
  );
}

export function findById(
  id: string,
  userId: string,
): TodoTaskRow | undefined {
  const db = getDb();
  const stmt = db.prepare(
    'SELECT * FROM todo_tasks WHERE id = ? AND userId = ?',
  );
  stmt.bind([id, userId]);
  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as TodoTaskRow;
    stmt.free();
    return row;
  }
  stmt.free();
  return undefined;
}

export function create(t: {
  id: string;
  userId: string;
  taskName: string;
  taskSort: number;
  createdDt: string;
  dueDt: string | null;
  isCompleted: number;
  isArchived: number;
  todoCategoryId: string | null;
  todoPriorityId: string | null;
  syncDt: string;
}): void {
  const db = getDb();
  db.run(
    `INSERT INTO todo_tasks
       (id, userId, taskName, taskSort, createdDt, dueDt,
        isCompleted, isArchived, todoCategoryId, todoPriorityId, syncDt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      t.id,
      t.userId,
      t.taskName,
      t.taskSort,
      t.createdDt,
      t.dueDt,
      t.isCompleted,
      t.isArchived,
      t.todoCategoryId,
      t.todoPriorityId,
      t.syncDt,
    ],
  );
  saveDb();
}

export function update(
  id: string,
  userId: string,
  data: {
    taskName: string;
    taskSort: number;
    createdDt: string;
    dueDt: string | null;
    isCompleted: number;
    isArchived: number;
    todoCategoryId: string | null;
    todoPriorityId: string | null;
    syncDt: string;
  },
): void {
  const db = getDb();
  db.run(
    `UPDATE todo_tasks
        SET taskName = ?, taskSort = ?, createdDt = ?, dueDt = ?,
            isCompleted = ?, isArchived = ?, todoCategoryId = ?,
            todoPriorityId = ?, syncDt = ?
      WHERE id = ? AND userId = ?`,
    [
      data.taskName,
      data.taskSort,
      data.createdDt,
      data.dueDt,
      data.isCompleted,
      data.isArchived,
      data.todoCategoryId,
      data.todoPriorityId,
      data.syncDt,
      id,
      userId,
    ],
  );
  saveDb();
}

export function remove(id: string, userId: string): boolean {
  const exists = findById(id, userId);
  if (!exists) return false;

  const db = getDb();
  db.run('DELETE FROM todo_tasks WHERE id = ? AND userId = ?', [id, userId]);
  saveDb();
  return true;
}
