// src/routes/todoTasks.ts — frontend-compatible task CRUD
// Mounts at /api/v1/TodoTasks (PascalCase paths expected by Vue/React frontends)
// Translates between Express DB schema and frontend DTO field names
import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/database.js';

const router = Router();

interface TaskDTO {
  id: string;
  taskName: string;
  taskSort: number;
  createdDt: string;
  dueDt: string | null;
  isCompleted: boolean;
  isArchived: boolean;
  todoCategoryId: string | null;
  todoPriorityId: string | null;
  syncDt: string;
}

function mapRow(row: any): TaskDTO {
  return {
    id: row.id,
    taskName: row.title,
    taskSort: row.task_sort ?? 0,
    createdDt: row.created_at,
    dueDt: row.due_date || null,
    isCompleted: row.status === 'done',
    isArchived: row.is_archived === 1,
    todoCategoryId: row.category_id || null,
    todoPriorityId: row.todo_priority_id || null,
    syncDt: row.updated_at,
  };
}

// GET /api/v1/TodoTasks
router.get('/', (req: Request, res: Response) => {
  const rows = getDb()
    .prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user!.userId);
  res.json(rows.map(mapRow));
});

// GET /api/v1/TodoTasks/:id
router.get('/:id', (req: Request, res: Response) => {
  const row = getDb()
    .prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?')
    .get(req.params.id as string, req.user!.userId);
  if (!row) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.json(mapRow(row));
});

// POST /api/v1/TodoTasks
router.post('/', (req: Request, res: Response) => {
  const taskName = req.body.taskName;
  if (!taskName || typeof taskName !== 'string' || taskName.trim() === '') {
    res.status(400).json({ messages: ['taskName is required'] });
    return;
  }

  const id = req.body.id || uuidv4();
  const now = new Date().toISOString();
  const status = req.body.isCompleted ? 'done' : 'todo';

  getDb().prepare(`
    INSERT INTO tasks (id, title, description, status, priority, due_date, category_id, user_id, created_at, updated_at, task_sort, is_archived, todo_priority_id)
    VALUES (?, ?, '', ?, 'medium', ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    taskName.trim(),
    status,
    req.body.dueDt ?? null,
    req.body.todoCategoryId ?? null,
    req.user!.userId,
    req.body.createdDt ?? now,
    now,
    req.body.taskSort ?? 0,
    req.body.isArchived ? 1 : 0,
    req.body.todoPriorityId ?? null,
  );

  const row = getDb().prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  res.status(201).json(mapRow(row));
});

// PUT /api/v1/TodoTasks/:id
router.put('/:id', (req: Request, res: Response) => {
  const taskName = req.body.taskName;
  if (!taskName || typeof taskName !== 'string' || taskName.trim() === '') {
    res.status(400).json({ messages: ['taskName is required'] });
    return;
  }

  const existing = getDb()
    .prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?')
    .get(req.params.id as string, req.user!.userId);
  if (!existing) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }

  const now = new Date().toISOString();
  const status = req.body.isCompleted ? 'done' : 'todo';

  getDb().prepare(`
    UPDATE tasks
    SET title = ?, status = ?, due_date = ?, category_id = ?, updated_at = ?,
        task_sort = ?, is_archived = ?, todo_priority_id = ?
    WHERE id = ? AND user_id = ?
  `).run(
    taskName.trim(),
    status,
    req.body.dueDt ?? null,
    req.body.todoCategoryId ?? null,
    now,
    req.body.taskSort ?? 0,
    req.body.isArchived ? 1 : 0,
    req.body.todoPriorityId ?? null,
    req.params.id as string,
    req.user!.userId,
  );

  const row = getDb().prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id as string);
  res.json(mapRow(row));
});

// DELETE /api/v1/TodoTasks/:id
router.delete('/:id', (req: Request, res: Response) => {
  const result = getDb()
    .prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
    .run(req.params.id as string, req.user!.userId);
  if (result.changes === 0) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.status(204).send();
});

export default router;
