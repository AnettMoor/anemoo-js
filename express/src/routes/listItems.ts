import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { validateBody, validateIdParam } from '../middleware/validate.js';
import * as listItemRepo from '../db/repositories/listItemRepository.js';
import type { ListItemRow, ListItemResponse } from '../types/index.js';

const router = Router();

/** Convert DB row → API response (boolean instead of 0/1). */
function toResponse(row: ListItemRow): ListItemResponse {
  return {
    id: row.id,
    description: row.description,
    completed: row.completed === 1,
  };
}

/** Middleware: require apiKey query parameter. */
function requireApiKey(
  req: import('express').Request,
  res: import('express').Response,
  next: import('express').NextFunction,
): void {
  const apiKey = req.query.apiKey;
  if (!apiKey || typeof apiKey !== 'string' || apiKey.trim() === '') {
    res.status(400).json({ messages: ['Query parameter "apiKey" is required.'] });
    return;
  }
  next();
}

// ------------------------------------------------------------------ GET all
router.get('/', requireApiKey, (req, res) => {
  const apiKey = req.query.apiKey as string;
  const completedParam = req.query.completed;

  let completed: boolean | undefined;
  if (completedParam === 'true') completed = true;
  else if (completedParam === 'false') completed = false;

  const rows = listItemRepo.findAllByApiKey(apiKey, completed);
  res.json(rows.map(toResponse));
});

// ------------------------------------------------------------------ GET :id
router.get('/:id', requireApiKey, validateIdParam, (req, res) => {
  const apiKey = req.query.apiKey as string;
  const id = req.params.id as string;

  const row = listItemRepo.findById(id, apiKey);
  if (!row) {
    res.status(404).json({ messages: ['Item not found.'] });
    return;
  }

  res.json(toResponse(row));
});

// ------------------------------------------------------------------ POST
router.post(
  '/',
  requireApiKey,
  validateBody([
    { field: 'description', required: true, type: 'string' },
  ]),
  (req, res) => {
    const apiKey = req.query.apiKey as string;
    const { description, completed } = req.body as {
      description: string;
      completed?: boolean;
    };

    const id = uuidv4();
    listItemRepo.create({
      id,
      apiKey,
      description,
      completed: completed ? 1 : 0,
    });

    res.status(201).json({
      id,
      description,
      completed: completed ?? false,
    });
  },
);

// ------------------------------------------------------------------ PUT :id
router.put(
  '/:id',
  requireApiKey,
  validateIdParam,
  validateBody([
    { field: 'id', required: true, type: 'string' },
    { field: 'description', required: true, type: 'string' },
    { field: 'completed', required: true, type: 'boolean' },
  ]),
  (req, res) => {
    const apiKey = req.query.apiKey as string;
    const id = req.params.id as string;

    const existing = listItemRepo.findById(id, apiKey);
    if (!existing) {
      res.status(404).json({ messages: ['Item not found.'] });
      return;
    }

    const { description, completed } = req.body as {
      description: string;
      completed: boolean;
    };

    listItemRepo.update(id, apiKey, {
      description,
      completed: completed ? 1 : 0,
    });

    res.json({ id, description, completed });
  },
);

// ------------------------------------------------------------------ DELETE :id
router.delete('/:id', requireApiKey, validateIdParam, (req, res) => {
  const apiKey = req.query.apiKey as string;
  const id = req.params.id as string;

  const deleted = listItemRepo.remove(id, apiKey);
  if (!deleted) {
    res.status(404).json({ messages: ['Item not found.'] });
    return;
  }

  res.status(204).send();
});

export default router;
