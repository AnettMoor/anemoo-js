import { getPool } from '../database.js';
import type { TodoCategoryRow } from '../../types/index.js';

export async function findAllByUserId(userId: string): Promise<TodoCategoryRow[]> {
  const { rows } = await getPool().query(
    'SELECT * FROM todo_categories WHERE "userId" = $1 ORDER BY "categorySort"',
    [userId],
  );
  return rows as TodoCategoryRow[];
}

export async function findById(
  id: string,
  userId: string,
): Promise<TodoCategoryRow | undefined> {
  const { rows } = await getPool().query(
    'SELECT * FROM todo_categories WHERE id = $1 AND "userId" = $2',
    [id, userId],
  );
  return rows[0] as TodoCategoryRow | undefined;
}

export async function create(cat: {
  id: string;
  userId: string;
  categoryName: string;
  categorySort: number;
  syncDt: string;
  tag: string;
}): Promise<void> {
  await getPool().query(
    `INSERT INTO todo_categories (id, "userId", "categoryName", "categorySort", "syncDt", tag)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [cat.id, cat.userId, cat.categoryName, cat.categorySort, cat.syncDt, cat.tag],
  );
}

export async function update(
  id: string,
  userId: string,
  data: {
    categoryName: string;
    categorySort: number;
    syncDt: string;
    tag: string;
  },
): Promise<void> {
  await getPool().query(
    `UPDATE todo_categories
        SET "categoryName" = $1, "categorySort" = $2, "syncDt" = $3, tag = $4
      WHERE id = $5 AND "userId" = $6`,
    [data.categoryName, data.categorySort, data.syncDt, data.tag, id, userId],
  );
}

export async function remove(id: string, userId: string): Promise<boolean> {
  const existing = await findById(id, userId);
  if (!existing) return false;

  await getPool().query(
    'DELETE FROM todo_categories WHERE id = $1 AND "userId" = $2',
    [id, userId],
  );
  return true;
}
