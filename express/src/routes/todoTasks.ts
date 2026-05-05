import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, validateIdParam, isUuid } from '../middleware/validate.js';
import * as taskRepo from '../db/repositories/todoTaskRepository.js';
import type { TodoTaskRow, TodoTaskResponse } from '../types/index.js';

const router = Router();

// All routes require JWT auth
router.use(requireAuth);

/** Convert DB row → API response. PG returns native booleans. */
function toResponse(row: TodoTaskRow): TodoTaskResponse {
  return {
    id: row.id,
    appUserId: row.userId,
    taskName: row.taskName,
    taskSort: row.taskSort,
    createdDt: row.createdDt,
    dueDt: row.dueDt,
    isCompleted: row.isCompleted,
    isArchived: row.isArchived,
    todoCategoryId: row.todoCategoryId ?? '',
    todoPriorityId: row.todoPriorityId ?? '',
    syncDt: row.syncDt,
  };
}

// ------------------------------------------------------------------ GET all
router.get('/', async (req, res) => {
  const rows = await taskRepo.findAllByUserId(req.userId!);
  res.json(rows.map(toResponse));
});

// ------------------------------------------------------------------ GET :id
router.get('/:id', validateIdParam, async (req, res) => {
  const row = await taskRepo.findById(req.params.id as string, req.userId!);
  if (!row) {
    res.status(404).json({ messages: ['Task not found.'] });
    return;
  }
  res.json(toResponse(row));
});

// ------------------------------------------------------------------ POST
router.post(
  '/',
  validateBody([
    { field: 'taskName', required: true, type: 'string' },
  ]),
  async (req, res) => {
    const body = req.body as {
      id?: string;
      taskName: string;
      taskSort?: number;
      createdDt?: string;
      dueDt?: string | null;
      isCompleted?: boolean;
      isArchived?: boolean;
      todoCategoryId?: string | null;
      todoPriorityId?: string | null;
      syncDt?: string;
    };

    if (body.id !== undefined && !isUuid(body.id)) {
      res.status(400).json({ messages: ['Field \'id\' must be a valid UUID.'] });
      return;
    }

    const now = new Date().toISOString();
    const id = body.id ?? uuidv4();

    const data = {
      id,
      userId: req.userId!,
      taskName: body.taskName,
      taskSort: body.taskSort ?? 0,
      createdDt: body.createdDt ?? now,
      dueDt: body.dueDt ?? null,
      isCompleted: body.isCompleted ?? false,
      isArchived: body.isArchived ?? false,
      todoCategoryId: body.todoCategoryId ?? null,
      todoPriorityId: body.todoPriorityId ?? null,
      syncDt: now,
    };

    await taskRepo.create(data);

    res.status(201).json({
      id: data.id,
      appUserId: req.userId!,
      taskName: data.taskName,
      taskSort: data.taskSort,
      createdDt: data.createdDt,
      dueDt: data.dueDt,
      isCompleted: data.isCompleted,
      isArchived: data.isArchived,
      todoCategoryId: data.todoCategoryId ?? '',
      todoPriorityId: data.todoPriorityId ?? '',
      syncDt: data.syncDt,
    });
  },
);

// ------------------------------------------------------------------ PUT :id
router.put(
  '/:id',
  validateIdParam,
  validateBody([
    { field: 'id', required: true, type: 'string' },
    { field: 'taskName', required: true, type: 'string' },
    { field: 'taskSort', required: true, type: 'number' },
    { field: 'createdDt', required: true, type: 'string' },
    { field: 'isCompleted', required: true, type: 'boolean' },
    { field: 'isArchived', required: true, type: 'boolean' },
  ]),
  async (req, res) => {
    const id = req.params.id as string;

    if (req.body.id !== id) {
      res.status(400).json({ messages: ['URL id and body id must match.'] });
      return;
    }

    const existing = await taskRepo.findById(id, req.userId!);
    if (!existing) {
      res.status(404).json({ messages: ['Task not found.'] });
      return;
    }

    const body = req.body as {
      taskName: string;
      taskSort: number;
      createdDt: string;
      dueDt?: string | null;
      isCompleted: boolean;
      isArchived: boolean;
      todoCategoryId?: string | null;
      todoPriorityId?: string | null;
      syncDt?: string;
    };

    const now = new Date().toISOString();
    const data = {
      taskName: body.taskName,
      taskSort: body.taskSort,
      createdDt: body.createdDt,
      dueDt: body.dueDt ?? null,
      isCompleted: body.isCompleted,
      isArchived: body.isArchived,
      todoCategoryId: body.todoCategoryId ?? null,
      todoPriorityId: body.todoPriorityId ?? null,
      syncDt: now,
    };

    await taskRepo.update(id, req.userId!, data);

    res.json({
      id,
      appUserId: req.userId!,
      taskName: data.taskName,
      taskSort: data.taskSort,
      createdDt: data.createdDt,
      dueDt: data.dueDt,
      isCompleted: data.isCompleted,
      isArchived: data.isArchived,
      todoCategoryId: data.todoCategoryId ?? '',
      todoPriorityId: data.todoPriorityId ?? '',
      syncDt: data.syncDt,
    });
  },
);

// ------------------------------------------------------------------ DELETE :id
router.delete('/:id', validateIdParam, async (req, res) => {
  const deleted = await taskRepo.remove(req.params.id as string, req.userId!);
  if (!deleted) {
    res.status(404).json({ messages: ['Task not found.'] });
    return;
  }
  res.status(204).send();
});

export default router;
