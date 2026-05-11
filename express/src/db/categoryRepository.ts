// src/db/categoryRepository.ts — repository pattern for category CRUD
import { v4 as uuidv4 } from 'uuid';
import { getDb } from './database.js';
import { ICategory } from '../types/index.js';

function mapRow(row: any): ICategory {
  return {
    id: row.id,
    name: row.name,
    userId: row.user_id,
    createdAt: row.created_at,
  };
}

export class CategoryRepository {
  findAll(userId: string): ICategory[] {
    return getDb()
      .prepare('SELECT * FROM categories WHERE user_id = ? ORDER BY created_at DESC')
      .all(userId)
      .map(mapRow);
  }

  findById(id: string, userId: string): ICategory | null {
    const row = getDb()
      .prepare('SELECT * FROM categories WHERE id = ? AND user_id = ?')
      .get(id, userId);
    return row ? mapRow(row) : null;
  }

  create(name: string, userId: string): ICategory {
    const id = uuidv4();
    getDb().prepare(`
      INSERT INTO categories (id, name, user_id) VALUES (?, ?, ?)
    `).run(id, name.trim(), userId);
    return this.findById(id, userId)!;
  }

  update(id: string, name: string, userId: string): ICategory | null {
    const existing = this.findById(id, userId);
    if (!existing) return null;

    getDb().prepare('UPDATE categories SET name = ? WHERE id = ? AND user_id = ?')
      .run(name.trim(), id, userId);
    return this.findById(id, userId);
  }

  delete(id: string, userId: string): boolean {
    const result = getDb()
      .prepare('DELETE FROM categories WHERE id = ? AND user_id = ?')
      .run(id, userId);
    return result.changes > 0;
  }
}

export const categoryRepository = new CategoryRepository();
