import { getPool } from '../database.js';
import type { TodoTaskRow } from '../../types/index.js';

export async function findAllByUserId(userId: string): Promise<TodoTaskRow[]> {
  const { rows } = await getPool().query(
    'SELECT * FROM todo_tasks WHERE "userId" = $1 ORDER BY "taskSort"',
    [userId],
  );
  return rows as TodoTaskRow[];
}

export async function findById(
  id: string,
  userId: string,
): Promise<TodoTaskRow | undefined> {
  const { rows } = await getPool().query(
    'SELECT * FROM todo_tasks WHERE id = $1 AND "userId" = $2',
    [id, userId],
  );
  return rows[0] as TodoTaskRow | undefined;
}

export async function create(t: {
  id: string;
  userId: string;
  taskName: string;
  taskSort: number;
  createdDt: string;
  dueDt: string | null;
  isCompleted: boolean;
  isArchived: boolean;
  todoCategoryId: string | null;
  todoPriorityId: string | null;
  syncDt: string;
}): Promise<void> {
  await getPool().query(
    `INSERT INTO todo_tasks
       (id, "userId", "taskName", "taskSort", "createdDt", "dueDt",
        "isCompleted", "isArchived", "todoCategoryId", "todoPriorityId", "syncDt")
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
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
}

export async function update(
  id: string,
  userId: string,
  data: {
    taskName: string;
    taskSort: number;
    createdDt: string;
    dueDt: string | null;
    isCompleted: boolean;
    isArchived: boolean;
    todoCategoryId: string | null;
    todoPriorityId: string | null;
    syncDt: string;
  },
): Promise<void> {
  await getPool().query(
    `UPDATE todo_tasks
        SET "taskName" = $1, "taskSort" = $2, "createdDt" = $3, "dueDt" = $4,
            "isCompleted" = $5, "isArchived" = $6, "todoCategoryId" = $7,
            "todoPriorityId" = $8, "syncDt" = $9
      WHERE id = $10 AND "userId" = $11`,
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
}

export async function remove(id: string, userId: string): Promise<boolean> {
  const existing = await findById(id, userId);
  if (!existing) return false;

  await getPool().query(
    'DELETE FROM todo_tasks WHERE id = $1 AND "userId" = $2',
    [id, userId],
  );
  return true;
}
