import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, validateIdParam, isUuid } from '../middleware/validate.js';
import * as prioRepo from '../db/repositories/todoPriorityRepository.js';
import type { TodoPriorityRow, TodoPriorityResponse } from '../types/index.js';

const router = Router();

// All routes require JWT auth
router.use(requireAuth);

/** Convert DB row → API response (expose appUserId = userId). */
function toResponse(row: TodoPriorityRow): TodoPriorityResponse {
  return {
    id: row.id,
    appUserId: row.userId,
    priorityName: row.priorityName,
    prioritySort: row.prioritySort,
    syncDt: row.syncDt,
    tag: row.tag,
  };
}

// ------------------------------------------------------------------ GET all
router.get('/', async (req, res) => {
  const rows = await prioRepo.findAllByUserId(req.userId!);
  res.json(rows.map(toResponse));
});

// ------------------------------------------------------------------ GET :id
router.get('/:id', validateIdParam, async (req, res) => {
  const row = await prioRepo.findById(req.params.id as string, req.userId!);
  if (!row) {
    res.status(404).json({ messages: ['Priority not found.'] });
    return;
  }
  res.json(toResponse(row));
});

// ------------------------------------------------------------------ POST
router.post(
  '/',
  validateBody([
    { field: 'priorityName', required: true, type: 'string' },
  ]),
  async (req, res) => {
    const body = req.body as {
      id?: string;
      priorityName: string;
      prioritySort?: number;
      tag?: string;
    };

    if (body.id !== undefined && !isUuid(body.id)) {
      res.status(400).json({ messages: ['Field \'id\' must be a valid UUID.'] });
      return;
    }

    const now = new Date().toISOString();
    const id = body.id ?? uuidv4();

    await prioRepo.create({
      id,
      userId: req.userId!,
      priorityName: body.priorityName,
      prioritySort: body.prioritySort ?? 0,
      syncDt: now,
      tag: body.tag ?? '',
    });

    res.status(201).json({
      id,
      appUserId: req.userId!,
      priorityName: body.priorityName,
      prioritySort: body.prioritySort ?? 0,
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
    { field: 'priorityName', required: true, type: 'string' },
    { field: 'prioritySort', required: true, type: 'number' },
    { field: 'tag', required: true, type: 'string' },
  ]),
  async (req, res) => {
    const id = req.params.id as string;

    if (req.body.id !== id) {
      res.status(400).json({ messages: ['URL id and body id must match.'] });
      return;
    }

    const existing = await prioRepo.findById(id, req.userId!);
    if (!existing) {
      res.status(404).json({ messages: ['Priority not found.'] });
      return;
    }

    const body = req.body as {
      priorityName: string;
      prioritySort: number;
      tag: string;
    };

    const now = new Date().toISOString();
    await prioRepo.update(id, req.userId!, {
      priorityName: body.priorityName,
      prioritySort: body.prioritySort,
      syncDt: now,
      tag: body.tag,
    });

    res.json({
      id,
      appUserId: req.userId!,
      priorityName: body.priorityName,
      prioritySort: body.prioritySort,
      syncDt: now,
      tag: body.tag,
    });
  },
);

// ------------------------------------------------------------------ DELETE :id
router.delete('/:id', validateIdParam, async (req, res) => {
  const deleted = await prioRepo.remove(req.params.id as string, req.userId!);
  if (!deleted) {
    res.status(404).json({ messages: ['Priority not found.'] });
    return;
  }
  res.status(204).send();
});

export default router;
