// src/db/priorityRepository.ts — CRUD for priorities (frontend-compatible)
import { v4 as uuidv4 } from 'uuid';
import { getDb } from './database.js';

export interface Priority {
  id: string;
  appUserId: string;
  priorityName: string;
  prioritySort: number;
  syncDt: string;
  tag: string;
}

function mapRow(row: any): Priority {
  return {
    id: row.id,
    appUserId: row.user_id,
    priorityName: row.priority_name,
    prioritySort: row.priority_sort,
    syncDt: row.sync_dt,
    tag: row.tag ?? '',
  };
}

export class PriorityRepository {
  findAll(userId: string): Priority[] {
    return getDb()
      .prepare('SELECT * FROM priorities WHERE user_id = ? ORDER BY priority_sort')
      .all(userId)
      .map(mapRow);
  }

  findById(id: string, userId: string): Priority | null {
    const row = getDb()
      .prepare('SELECT * FROM priorities WHERE id = ? AND user_id = ?')
      .get(id, userId);
    return row ? mapRow(row) : null;
  }

  create(data: { id?: string; priorityName: string; prioritySort?: number; tag?: string }, userId: string): Priority {
    const id = data.id || uuidv4();
    const now = new Date().toISOString();
    getDb().prepare(`
      INSERT INTO priorities (id, user_id, priority_name, priority_sort, sync_dt, tag)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, userId, data.priorityName, data.prioritySort ?? 0, now, data.tag ?? '');
    return this.findById(id, userId)!;
  }

  update(id: string, data: { priorityName: string; prioritySort: number; tag?: string }, userId: string): Priority | null {
    const existing = this.findById(id, userId);
    if (!existing) return null;

    const now = new Date().toISOString();
    getDb().prepare(`
      UPDATE priorities SET priority_name = ?, priority_sort = ?, sync_dt = ?, tag = ?
      WHERE id = ? AND user_id = ?
    `).run(data.priorityName, data.prioritySort, now, data.tag ?? '', id, userId);
    return this.findById(id, userId);
  }

  delete(id: string, userId: string): boolean {
    const result = getDb()
      .prepare('DELETE FROM priorities WHERE id = ? AND user_id = ?')
      .run(id, userId);
    return result.changes > 0;
  }
}

export const priorityRepository = new PriorityRepository();
