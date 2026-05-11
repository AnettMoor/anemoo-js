// src/routes/todoCategories.ts — frontend-compatible category CRUD
// Mounts at /api/v1/TodoCategories (PascalCase paths expected by Vue/React frontends)
// Translates between Express DB schema (name, created_at) and frontend DTO (categoryName, categorySort, syncDt)
import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/database.js';

const router = Router();

//define what the frontend expects
interface CategoryDTO {
  id: string;
  categoryName: string;
  categorySort: number;
  syncDt: string;
  tag: string;
}

//translate db row into dto
function mapRow(row: any): CategoryDTO {
  return {
    id: row.id,
    categoryName: row.name,
    categorySort: 0,          // Express schema has no sort column; default 0
    syncDt: row.created_at,
    tag: '',
  };
}

// GET /api/v1/TodoCategories
router.get('/', (req: Request, res: Response) => {
  const rows = getDb()
    .prepare('SELECT * FROM categories WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user!.userId);
  res.json(rows.map(mapRow));
});

// GET /api/v1/TodoCategories/:id
router.get('/:id', (req: Request, res: Response) => {
  const row = getDb()
    .prepare('SELECT * FROM categories WHERE id = ? AND user_id = ?')
    .get(req.params.id as string, req.user!.userId);
  if (!row) {
    res.status(404).json({ message: 'Category not found' });
    return;
  }
  res.json(mapRow(row));
});

// POST /api/v1/TodoCategories
router.post('/', (req: Request, res: Response) => {
  const name = req.body.categoryName;
  if (!name || typeof name !== 'string' || name.trim() === '') {
    res.status(400).json({ messages: ['categoryName is required'] });
    return;
  }
  const id = req.body.id || uuidv4();
  const now = new Date().toISOString();
  getDb().prepare('INSERT INTO categories (id, name, user_id, created_at) VALUES (?, ?, ?, ?)')
    .run(id, name.trim(), req.user!.userId, now);

  const row = getDb().prepare('SELECT * FROM categories WHERE id = ?').get(id);
  res.status(201).json(mapRow(row));
});

// PUT /api/v1/TodoCategories/:id
router.put('/:id', (req: Request, res: Response) => {
  const name = req.body.categoryName;
  if (!name || typeof name !== 'string' || name.trim() === '') {
    res.status(400).json({ messages: ['categoryName is required'] });
    return;
  }
  const existing = getDb()
    .prepare('SELECT * FROM categories WHERE id = ? AND user_id = ?')
    .get(req.params.id as string, req.user!.userId);
  if (!existing) {
    res.status(404).json({ message: 'Category not found' });
    return;
  }
  getDb().prepare('UPDATE categories SET name = ? WHERE id = ? AND user_id = ?')
    .run(name.trim(), req.params.id as string, req.user!.userId);

  const row = getDb().prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id as string);
  res.json(mapRow(row));
});

// DELETE /api/v1/TodoCategories/:id
router.delete('/:id', (req: Request, res: Response) => {
  const result = getDb()
    .prepare('DELETE FROM categories WHERE id = ? AND user_id = ?')
    .run(req.params.id as string, req.user!.userId);
  if (result.changes === 0) {
    res.status(404).json({ message: 'Category not found' });
    return;
  }
  res.status(204).send();
});

export default router;
