// src/routes/categories.ts — lecture-aligned
import { Router, Request, Response } from 'express';
import { categoryRepository } from '../db/categoryRepository.js';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const categories = categoryRepository.findAll(req.user!.userId);
  res.json(categories);
});

router.get('/:id', (req: Request, res: Response) => {
  const category = categoryRepository.findById(req.params.id as string, req.user!.userId);
  if (!category) {
    res.status(404).json({ message: 'Category not found' });
    return;
  }
  res.json(category);
});

router.post('/', (req: Request, res: Response) => {
  if (!req.body.name || typeof req.body.name !== 'string' || req.body.name.trim() === '') {
    res.status(400).json({ messages: ['name is required and must be a non-empty string'] });
    return;
  }

  const category = categoryRepository.create(req.body.name, req.user!.userId);
  res.status(201).json(category);
});

router.put('/:id', (req: Request, res: Response) => {
  if (!req.body.name || typeof req.body.name !== 'string' || req.body.name.trim() === '') {
    res.status(400).json({ messages: ['name is required and must be a non-empty string'] });
    return;
  }

  const category = categoryRepository.update(req.params.id as string, req.body.name, req.user!.userId);
  if (!category) {
    res.status(404).json({ message: 'Category not found' });
    return;
  }
  res.json(category);
});

router.delete('/:id', (req: Request, res: Response) => {
  const deleted = categoryRepository.delete(req.params.id as string, req.user!.userId);
  if (!deleted) {
    res.status(404).json({ message: 'Category not found' });
    return;
  }
  res.status(204).send();
});

export default router;
