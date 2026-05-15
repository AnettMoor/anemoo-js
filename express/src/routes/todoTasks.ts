// src/routes/todoTasks.ts — frontend-compatible task CRUD using Repository pattern
// Mounts at /api/v1/TodoTasks (PascalCase paths expected by Vue/React frontends)
// Translates between internal ITask and frontend TaskDTO field names
import { Router, Request, Response } from 'express';
import { taskRepository } from '../db/taskRepository.js';
import type { ITask } from '../types/index.js';

const router = Router();

// Frontend DTO shape expected by Vue/React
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

// Map internal ITask to frontend DTO
function toDTO(task: ITask): TaskDTO {
  return {
    id: task.id,
    taskName: task.title,
    taskSort: 0,
    createdDt: task.createdAt,
    dueDt: task.dueDate || null,
    isCompleted: task.status === 'done',
    isArchived: false,
    todoCategoryId: task.categoryId || null,
    todoPriorityId: task.todoPriorityId || null,
    syncDt: task.updatedAt,
  };
}

// GET /api/v1/TodoTasks
router.get('/', (req: Request, res: Response) => {
  const tasks = taskRepository.findAll(req.user!.userId);
  res.json(tasks.map(toDTO));
});

// GET /api/v1/TodoTasks/:id
router.get('/:id', (req: Request, res: Response) => {
  const task = taskRepository.findById(req.params.id as string, req.user!.userId);
  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.json(toDTO(task));
});

// POST /api/v1/TodoTasks
router.post('/', (req: Request, res: Response) => {
  const taskName = req.body.taskName;
  if (!taskName || typeof taskName !== 'string' || taskName.trim() === '') {
    res.status(400).json({ messages: ['taskName is required'] });
    return;
  }

  const task = taskRepository.create({
    title: taskName.trim(),
    status: req.body.isCompleted ? 'done' : 'todo',
    dueDate: req.body.dueDt ?? null,
    categoryId: req.body.todoCategoryId ?? null,
    todoPriorityId: req.body.todoPriorityId ?? null,
  }, req.user!.userId);

  res.status(201).json(toDTO(task));
});

// PUT /api/v1/TodoTasks/:id
router.put('/:id', (req: Request, res: Response) => {
  const taskName = req.body.taskName;
  if (!taskName || typeof taskName !== 'string' || taskName.trim() === '') {
    res.status(400).json({ messages: ['taskName is required'] });
    return;
  }

  const task = taskRepository.partialUpdate(req.params.id as string, {
    title: taskName.trim(),
    status: req.body.isCompleted ? 'done' : 'todo',
    dueDate: req.body.dueDt ?? null,
    categoryId: req.body.todoCategoryId ?? null,
    todoPriorityId: req.body.todoPriorityId ?? null,
  }, req.user!.userId);

  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.json(toDTO(task));
});

// DELETE /api/v1/TodoTasks/:id
router.delete('/:id', (req: Request, res: Response) => {
  const deleted = taskRepository.delete(req.params.id as string, req.user!.userId);
  if (!deleted) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.status(204).send();
});

export default router;
