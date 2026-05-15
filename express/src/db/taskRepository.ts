// src/db/taskRepository.ts — repository pattern for task CRUD
import { v4 as uuidv4 } from 'uuid';
import { getDb } from './database.js';
import { ITask, ICreateTaskDTO, IUpdateTaskDTO } from '../types/index.js';

// Map snake_case DB rows to camelCase interface
function mapRow(row: any): ITask {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date,
    categoryId: row.category_id,
    todoPriorityId: row.todo_priority_id ?? null,
    userId: row.user_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class TaskRepository {
  findAll(userId: string, filters?: { status?: string; priority?: string }): ITask[] {
    const db = getDb();
    let sql = 'SELECT * FROM tasks WHERE user_id = ?';
    const params: unknown[] = [userId];

    if (filters?.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters?.priority) {
      sql += ' AND priority = ?';
      params.push(filters.priority);
    }

    sql += ' ORDER BY created_at DESC';
    return db.prepare(sql).all(...params).map(mapRow);
  }

  findById(id: string, userId: string): ITask | null {
    const row = getDb()
      .prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?')
      .get(id, userId);
    return row ? mapRow(row) : null;
  }

  create(dto: ICreateTaskDTO, userId: string): ITask {
    const id = uuidv4();
    const now = new Date().toISOString();

    getDb().prepare(`
      INSERT INTO tasks (id, title, description, status, priority, due_date, category_id, todo_priority_id, user_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      dto.title,
      dto.description ?? '',
      dto.status ?? 'todo',
      dto.priority ?? 'medium',
      dto.dueDate ?? null,
      dto.categoryId ?? null,
      dto.todoPriorityId ?? null,
      userId,
      now,
      now,
    );

    return this.findById(id, userId)!;
  }

  update(id: string, dto: IUpdateTaskDTO, userId: string): ITask | null {
    const existing = this.findById(id, userId);
    if (!existing) return null;

    getDb().prepare(`
      UPDATE tasks
      SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, category_id = ?, todo_priority_id = ?, updated_at = ?
      WHERE id = ? AND user_id = ?
    `).run(
      dto.title,
      dto.description,
      dto.status,
      dto.priority,
      dto.dueDate,
      dto.categoryId,
      dto.todoPriorityId,
      new Date().toISOString(),
      id,
      userId,
    );

    return this.findById(id, userId);
  }

  partialUpdate(id: string, fields: Partial<ICreateTaskDTO>, userId: string): ITask | null {
    const existing = this.findById(id, userId);
    if (!existing) return null;

    const merged = {
      title: fields.title ?? existing.title,
      description: fields.description ?? existing.description,
      status: fields.status ?? existing.status,
      priority: fields.priority ?? existing.priority,
      dueDate: fields.dueDate !== undefined ? fields.dueDate : existing.dueDate,
      categoryId: fields.categoryId !== undefined ? fields.categoryId : existing.categoryId,
      todoPriorityId: fields.todoPriorityId !== undefined ? fields.todoPriorityId : existing.todoPriorityId,
    };

    getDb().prepare(`
      UPDATE tasks
      SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, category_id = ?, todo_priority_id = ?, updated_at = ?
      WHERE id = ? AND user_id = ?
    `).run(
      merged.title,
      merged.description,
      merged.status,
      merged.priority,
      merged.dueDate,
      merged.categoryId,
      merged.todoPriorityId,
      new Date().toISOString(),
      id,
      userId,
    );

    return this.findById(id, userId);
  }

  delete(id: string, userId: string): boolean {
    const result = getDb()
      .prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
      .run(id, userId);
    return result.changes > 0;
  }
}

export const taskRepository = new TaskRepository();
