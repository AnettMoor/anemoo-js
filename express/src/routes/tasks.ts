// src/routes/tasks.ts — lecture-aligned with validation + PATCH
import { Router, Request, Response } from 'express';
import { taskRepository } from '../db/taskRepository.js';

const router = Router();

// ── Validation helpers (Fix #10: manual field-level, lecture pattern) ──

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// Shared field-level checks (used by both create and update)
function validateTaskFields(body: Record<string, unknown>, errors: string[]): void {
  if (body.status !== undefined && !['todo', 'in_progress', 'done'].includes(body.status as string)) {
    errors.push('status must be one of: todo, in_progress, done');
  }
  if (body.priority !== undefined && !['low', 'medium', 'high'].includes(body.priority as string)) {
    errors.push('priority must be one of: low, medium, high');
  }
  if (body.dueDate !== undefined && body.dueDate !== null && isNaN(Date.parse(body.dueDate as string))) {
    errors.push('dueDate must be a valid ISO date string or null');
  }
  if (body.description !== undefined && typeof body.description !== 'string') {
    errors.push('description must be a string');
  }
  if (body.categoryId !== undefined && body.categoryId !== null && typeof body.categoryId !== 'string') {
    errors.push('categoryId must be a string or null');
  }
}

// POST — title required, everything else optional (has defaults)
function validateCreateTask(body: Record<string, unknown>): ValidationResult {
  const errors: string[] = [];
  if (!body.title || typeof body.title !== 'string' || (body.title as string).trim() === '') {
    errors.push('title is required and must be a non-empty string');
  }
  validateTaskFields(body, errors);
  return { valid: errors.length === 0, errors };
}

// PUT — all fields required (full replacement)
function validateUpdateTask(body: Record<string, unknown>): ValidationResult {
  const errors: string[] = [];
  if (!body.title || typeof body.title !== 'string' || (body.title as string).trim() === '') {
    errors.push('title is required');
  }
  if (typeof body.description !== 'string') {
    errors.push('description is required');
  }
  if (!['todo', 'in_progress', 'done'].includes(body.status as string)) {
    errors.push('status is required and must be one of: todo, in_progress, done');
  }
  if (!['low', 'medium', 'high'].includes(body.priority as string)) {
    errors.push('priority is required and must be one of: low, medium, high');
  }
  // dueDate: required field, must be a valid date string or null
  if (body.dueDate !== null && (body.dueDate === undefined || isNaN(Date.parse(body.dueDate as string)))) {
    errors.push('dueDate is required and must be a valid ISO date string or null');
  }
  // categoryId: required field, must be a string or null
  if (body.categoryId !== null && (body.categoryId === undefined || typeof body.categoryId !== 'string')) {
    errors.push('categoryId is required and must be a string or null');
  }
  return { valid: errors.length === 0, errors };
}

// ── Routes ──

// GET /api/v1/tasks — list with optional filtering
router.get('/', (req: Request, res: Response) => {
  const userId = req.user!.userId;
  const tasks = taskRepository.findAll(userId, {
    status: req.query.status as string | undefined,
    priority: req.query.priority as string | undefined,
  });
  res.json(tasks);
});

// GET /api/v1/tasks/:id
router.get('/:id', (req: Request, res: Response) => {
  const task = taskRepository.findById(req.params.id as string, req.user!.userId);
  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.json(task);
});

// POST /api/v1/tasks
router.post('/', (req: Request, res: Response) => {
  const { valid, errors } = validateCreateTask(req.body);
  if (!valid) {
    res.status(400).json({ messages: errors });
    return;
  }

  const task = taskRepository.create(req.body, req.user!.userId);
  res.status(201).json(task);
});

// PUT /api/v1/tasks/:id — full replace (all fields required)
router.put('/:id', (req: Request, res: Response) => {
  const { valid, errors } = validateUpdateTask(req.body);
  if (!valid) {
    res.status(400).json({ messages: errors });
    return;
  }

  const task = taskRepository.update(req.params.id as string, req.body, req.user!.userId);
  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.json(task);
});

// PATCH /api/v1/tasks/:id — partial update (Fix #7)
router.patch('/:id', (req: Request, res: Response) => {
  const errors: string[] = [];
  validateTaskFields(req.body, errors);
  if (req.body.title !== undefined && (typeof req.body.title !== 'string' || req.body.title.trim() === '')) {
    errors.push('title must be a non-empty string');
  }
  if (errors.length > 0) {
    res.status(400).json({ messages: errors });
    return;
  }

  const task = taskRepository.partialUpdate(req.params.id as string, req.body, req.user!.userId);
  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.json(task);
});

// DELETE /api/v1/tasks/:id
router.delete('/:id', (req: Request, res: Response) => {
  const deleted = taskRepository.delete(req.params.id as string, req.user!.userId);
  if (!deleted) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.status(204).send();
});

export default router;
