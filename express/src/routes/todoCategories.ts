// src/routes/todoCategories.ts — frontend-compatible category CRUD using Repository pattern
// Mounts at /api/v1/TodoCategories (PascalCase paths expected by Vue/React frontends)
// Translates between internal ICategory and frontend CategoryDTO field names
import { Router, Request, Response } from 'express';
import { categoryRepository } from '../db/categoryRepository.js';
import type { ICategory } from '../types/index.js';

const router = Router();

// Frontend DTO shape expected by Vue/React
interface CategoryDTO {
  id: string;
  categoryName: string;
  categorySort: number;
  syncDt: string;
  tag: string;
}

// Map internal ICategory to frontend DTO
function toDTO(category: ICategory): CategoryDTO {
  return {
    id: category.id,
    categoryName: category.name,
    categorySort: 0,
    syncDt: category.createdAt,
    tag: '',
  };
}

// GET /api/v1/TodoCategories
router.get('/', (req: Request, res: Response) => {
  const categories = categoryRepository.findAll(req.user!.userId);
  //take dto object, serialize it to json, write to response body
  res.json(categories.map(toDTO));
});

// GET /api/v1/TodoCategories/:id
router.get('/:id', (req: Request, res: Response) => {
  const category = categoryRepository.findById(req.params.id as string, req.user!.userId);
  if (!category) {
    res.status(404).json({ message: 'Category not found' });
    return;
  }
  res.json(toDTO(category));
});

// POST /api/v1/TodoCategories
router.post('/', (req: Request, res: Response) => {
  const name = req.body.categoryName;
  if (!name || typeof name !== 'string' || name.trim() === '') {
    res.status(400).json({ messages: ['categoryName is required'] });
    return;
  }

  const category = categoryRepository.create(name, req.user!.userId);
  res.status(201).json(toDTO(category));
});

// PUT /api/v1/TodoCategories/:id
router.put('/:id', (req: Request, res: Response) => {
  const name = req.body.categoryName;
  if (!name || typeof name !== 'string' || name.trim() === '') {
    res.status(400).json({ messages: ['categoryName is required'] });
    return;
  }

  const category = categoryRepository.update(req.params.id as string, name, req.user!.userId);
  if (!category) {
    res.status(404).json({ message: 'Category not found' });
    return;
  }
  res.json(toDTO(category));
});

// DELETE /api/v1/TodoCategories/:id
router.delete('/:id', (req: Request, res: Response) => {
  const deleted = categoryRepository.delete(req.params.id as string, req.user!.userId);
  if (!deleted) {
    res.status(404).json({ message: 'Category not found' });
    return;
  }
  res.status(204).send();
});

export default router;
