/*
  storage.ts
  Purpose: Async CRUD wrapper around localStorage for persisting tasks.
*/

import type { Task, StorageApi } from './types.js';
import { STORAGE_KEY_TASKS } from './types.js';

/**
 * Get all tasks from storage.
 * @returns Promise resolving to array of tasks
 */
export async function getTasks(): Promise<Task[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TASKS);
    if (!raw) return []; 
    
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    
    return parsed;
  } catch (err) {
    console.error('Storage getTasks failed:', err);
    throw new Error('Could not read tasks from storage.');
  }
}

/**
 * Save all tasks to storage. as json.
 * @param tasks - Array of tasks to save
 */
export async function saveTasks(tasks: Task[]): Promise<void> {
  try {
    localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(tasks));
  } catch (err) {
    console.error('Storage saveTasks failed:', err);
    throw new Error('Could not save tasks to storage.');
  }
}

/**
 * Add a new task to storage.
 * @param task - Task to add
 * @returns The added task
 */
export async function addTask(task: Task): Promise<Task> {
  try {
    const tasks = await getTasks();
    tasks.unshift(task);
    await saveTasks(tasks);
    return task;
  } catch (err) {
    console.error('Storage addTask failed:', err);
    throw err instanceof Error ? err : new Error('Could not add task.');
  }
}

/**
 * Update an existing task in storage.
 * @param task - Task with updated data
 * @returns The updated task
 */
export async function updateTask(task: Task): Promise<Task> {
  try {
    const tasks = await getTasks();
    const idx = tasks.findIndex((t) => t && t.id === task.id);
    if (idx === -1) throw new Error('Task not found.');
    //update the task with new values (keep old values for fields that are not provided)
    tasks[idx] = { ...tasks[idx], ...task };
    await saveTasks(tasks);
    return tasks[idx];
  } catch (err) {
    console.error('Storage updateTask failed:', err);
    throw err instanceof Error ? err : new Error('Could not update task.');
  }
}

/**
 * Delete a task from storage.
 * @param id - ID of task to delete
 */
export async function deleteTask(id: string): Promise<void> {
  try {
    const tasks = await getTasks();
    const next = tasks.filter((t) => t && t.id !== id);
    if (next.length === tasks.length) throw new Error('Task not found.');
    
    await saveTasks(next);
  } catch (err) {
    console.error('Storage deleteTask failed:', err);
    throw err instanceof Error ? err : new Error('Could not delete task.');
  }
}

// Storage API object for dependency injection
export const storageApi: StorageApi = {
  getTasks,
  saveTasks,
  addTask,
  updateTask,
  deleteTask
};
