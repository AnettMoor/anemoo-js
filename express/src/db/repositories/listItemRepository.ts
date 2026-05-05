import { getPool } from '../database.js';
import type { ListItemRow } from '../../types/index.js';

export async function findAllByApiKey(
  apiKey: string,
  completed?: boolean,
): Promise<ListItemRow[]> {
  if (completed === undefined) {
    const { rows } = await getPool().query(
      'SELECT * FROM list_items WHERE "apiKey" = $1',
      [apiKey],
    );
    return rows as ListItemRow[];
  }
  const { rows } = await getPool().query(
    'SELECT * FROM list_items WHERE "apiKey" = $1 AND completed = $2',
    [apiKey, completed],
  );
  return rows as ListItemRow[];
}

export async function findById(
  id: string,
  apiKey: string,
): Promise<ListItemRow | undefined> {
  const { rows } = await getPool().query(
    'SELECT * FROM list_items WHERE id = $1 AND "apiKey" = $2',
    [id, apiKey],
  );
  return rows[0] as ListItemRow | undefined;
}

export async function create(item: {
  id: string;
  apiKey: string;
  description: string;
  completed: boolean;
}): Promise<void> {
  await getPool().query(
    `INSERT INTO list_items (id, "apiKey", description, completed)
     VALUES ($1, $2, $3, $4)`,
    [item.id, item.apiKey, item.description, item.completed],
  );
}

export async function update(
  id: string,
  apiKey: string,
  data: { description: string; completed: boolean },
): Promise<void> {
  await getPool().query(
    `UPDATE list_items SET description = $1, completed = $2
     WHERE id = $3 AND "apiKey" = $4`,
    [data.description, data.completed, id, apiKey],
  );
}

export async function remove(id: string, apiKey: string): Promise<boolean> {
  const existing = await findById(id, apiKey);
  if (!existing) return false;

  await getPool().query(
    'DELETE FROM list_items WHERE id = $1 AND "apiKey" = $2',
    [id, apiKey],
  );
  return true;
}
