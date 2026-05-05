// src/routes/todoPriorities.ts — frontend-compatible priority CRUD
// Mounts at /api/v1/TodoPriorities (PascalCase paths expected by Vue/React frontends)
import { Router, Request, Response } from 'express';
import { priorityRepository } from '../db/priorityRepository.js';

const router = Router();

// GET /api/v1/TodoPriorities
router.get('/', (req: Request, res: Response) => {
  const priorities = priorityRepository.findAll(req.user!.userId);
  res.json(priorities);
});

// GET /api/v1/TodoPriorities/:id
router.get('/:id', (req: Request, res: Response) => {
  const priority = priorityRepository.findById(req.params.id as string, req.user!.userId);
  if (!priority) {
    res.status(404).json({ message: 'Priority not found' });
    return;
  }
  res.json(priority);
});

// POST /api/v1/TodoPriorities
router.post('/', (req: Request, res: Response) => {
  const { priorityName } = req.body;
  if (!priorityName || typeof priorityName !== 'string' || priorityName.trim() === '') {
    res.status(400).json({ messages: ['priorityName is required'] });
    return;
  }
  const priority = priorityRepository.create(req.body, req.user!.userId);
  res.status(201).json(priority);
});

// PUT /api/v1/TodoPriorities/:id
router.put('/:id', (req: Request, res: Response) => {
  const { priorityName, prioritySort } = req.body;
  if (!priorityName || typeof priorityName !== 'string' || priorityName.trim() === '') {
    res.status(400).json({ messages: ['priorityName is required'] });
    return;
  }
  const priority = priorityRepository.update(
    req.params.id as string,
    { priorityName, prioritySort: prioritySort ?? 0, tag: req.body.tag },
    req.user!.userId,
  );
  if (!priority) {
    res.status(404).json({ message: 'Priority not found' });
    return;
  }
  res.json(priority);
});

// DELETE /api/v1/TodoPriorities/:id
router.delete('/:id', (req: Request, res: Response) => {
  const deleted = priorityRepository.delete(req.params.id as string, req.user!.userId);
  if (!deleted) {
    res.status(404).json({ message: 'Priority not found' });
    return;
  }
  res.status(204).send();
});

export default router;
