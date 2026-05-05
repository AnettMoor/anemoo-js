import { getPool } from '../database.js';
import type { TodoPriorityRow } from '../../types/index.js';

export async function findAllByUserId(userId: string): Promise<TodoPriorityRow[]> {
  const { rows } = await getPool().query(
    'SELECT * FROM todo_priorities WHERE "userId" = $1 ORDER BY "prioritySort"',
    [userId],
  );
  return rows as TodoPriorityRow[];
}

export async function findById(
  id: string,
  userId: string,
): Promise<TodoPriorityRow | undefined> {
  const { rows } = await getPool().query(
    'SELECT * FROM todo_priorities WHERE id = $1 AND "userId" = $2',
    [id, userId],
  );
  return rows[0] as TodoPriorityRow | undefined;
}

export async function create(p: {
  id: string;
  userId: string;
  priorityName: string;
  prioritySort: number;
  syncDt: string;
  tag: string;
}): Promise<void> {
  await getPool().query(
    `INSERT INTO todo_priorities (id, "userId", "priorityName", "prioritySort", "syncDt", tag)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [p.id, p.userId, p.priorityName, p.prioritySort, p.syncDt, p.tag],
  );
}

export async function update(
  id: string,
  userId: string,
  data: {
    priorityName: string;
    prioritySort: number;
    syncDt: string;
    tag: string;
  },
): Promise<void> {
  await getPool().query(
    `UPDATE todo_priorities
        SET "priorityName" = $1, "prioritySort" = $2, "syncDt" = $3, tag = $4
      WHERE id = $5 AND "userId" = $6`,
    [data.priorityName, data.prioritySort, data.syncDt, data.tag, id, userId],
  );
}

export async function remove(id: string, userId: string): Promise<boolean> {
  const existing = await findById(id, userId);
  if (!existing) return false;

  await getPool().query(
    'DELETE FROM todo_priorities WHERE id = $1 AND "userId" = $2',
    [id, userId],
  );
  return true;
}
