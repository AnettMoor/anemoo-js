import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, validateIdParam, isUuid } from '../middleware/validate.js';
import * as catRepo from '../db/repositories/todoCategoryRepository.js';
import type { TodoCategoryRow, TodoCategoryResponse } from '../types/index.js';

const router = Router();

// All routes in this file require JWT auth
router.use(requireAuth);

/** Convert DB row → API response. */
function toResponse(row: TodoCategoryRow): TodoCategoryResponse {
  return {
    id: row.id,
    appUserId: row.userId,
    categoryName: row.categoryName,
    categorySort: row.categorySort,
    syncDt: row.syncDt,
    tag: row.tag,
  };
}

// ------------------------------------------------------------------ GET all
router.get('/', async (req, res) => {
  const rows = await catRepo.findAllByUserId(req.userId!);
  res.json(rows.map(toResponse));
});

// ------------------------------------------------------------------ GET :id
router.get('/:id', validateIdParam, async (req, res) => {
  const row = await catRepo.findById(req.params.id as string, req.userId!);
  if (!row) {
    res.status(404).json({ messages: ['Category not found.'] });
    return;
  }
  res.json(toResponse(row));
});

// ------------------------------------------------------------------ POST
router.post(
  '/',
  validateBody([
    { field: 'categoryName', required: true, type: 'string' },
  ]),
  async (req, res) => {
    const body = req.body as {
      id?: string;
      categoryName: string;
      categorySort?: number;
      tag?: string;
    };

    if (body.id !== undefined && !isUuid(body.id)) {
      res.status(400).json({ messages: ['Field \'id\' must be a valid UUID.'] });
      return;
    }

    const now = new Date().toISOString();
    const id = body.id ?? uuidv4();

    await catRepo.create({
      id,
      userId: req.userId!,
      categoryName: body.categoryName,
      categorySort: body.categorySort ?? 0,
      syncDt: now,
      tag: body.tag ?? '',
    });

    res.status(201).json({
      id,
      appUserId: req.userId!,
      categoryName: body.categoryName,
      categorySort: body.categorySort ?? 0,
      syncDt: now,
      tag: body.tag ?? '',
    });
  },
);

// ------------------------------------------------------------------ PUT :id
router.put(
  '/:id',
  validateIdParam,
  validateBody([
    { field: 'id', required: true, type: 'string' },
    { field: 'categoryName', required: true, type: 'string' },
    { field: 'categorySort', required: true, type: 'number' },
    { field: 'tag', required: true, type: 'string' },
  ]),
  async (req, res) => {
    const id = req.params.id as string;

    if (req.body.id !== id) {
      res.status(400).json({ messages: ['URL id and body id must match.'] });
      return;
    }

    const existing = await catRepo.findById(id, req.userId!);
    if (!existing) {
      res.status(404).json({ messages: ['Category not found.'] });
      return;
    }

    const body = req.body as {
      categoryName: string;
      categorySort: number;
      tag: string;
    };

    const now = new Date().toISOString();
    await catRepo.update(id, req.userId!, {
      categoryName: body.categoryName,
      categorySort: body.categorySort,
      syncDt: now,
      tag: body.tag,
    });

    res.json({
      id,
      appUserId: req.userId!,
      categoryName: body.categoryName,
      categorySort: body.categorySort,
      syncDt: now,
      tag: body.tag,
    });
  },
);

// ------------------------------------------------------------------ DELETE :id
router.delete('/:id', validateIdParam, async (req, res) => {
  const deleted = await catRepo.remove(req.params.id as string, req.userId!);
  if (!deleted) {
    res.status(404).json({ messages: ['Category not found.'] });
    return;
  }
  res.status(204).send();
});

export default router;
