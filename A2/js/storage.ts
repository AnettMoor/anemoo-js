/*
  storage.ts
  Purpose: Async CRUD wrapper around localStorage for persisting tasks and categories.
*/

import type { Task, Category, StorageApi } from './types.js';
import { STORAGE_KEY_TASKS, STORAGE_KEY_CATEGORIES } from './types.js';

// Default categories for the task manager
const DEFAULT_CATEGORIES: Category[] = [
  { id: 'c_work', name: 'Work', color: '#4f6fa8', defaultPriority: 'high' },
  { id: 'c_personal', name: 'Personal', color: '#a24a74', defaultPriority: 'medium' },
  { id: 'c_health', name: 'Health', color: '#2dd4bf', defaultPriority: 'high' },
  { id: 'c_shopping', name: 'Shopping', color: '#f59e0b', defaultPriority: 'low' }
];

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

/**
 * Get all categories from storage.
 * @returns Promise resolving to array of categories
 */
export async function getCategories(): Promise<Category[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CATEGORIES);
    if (!raw) {
      // Initialize with default categories if none exist
      await saveCategories(DEFAULT_CATEGORIES);
      return DEFAULT_CATEGORIES;
    }
    
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      await saveCategories(DEFAULT_CATEGORIES);
      return DEFAULT_CATEGORIES;
    }
    
    return parsed;
  } catch (err) {
    console.error('Storage getCategories failed:', err);
    // Return defaults on error
    return DEFAULT_CATEGORIES;
  }
}

/**
 * Save all categories to storage.
 * @param categories - Array of categories to save
 */
export async function saveCategories(categories: Category[]): Promise<void> {
  try {
    localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(categories));
  } catch (err) {
    console.error('Storage saveCategories failed:', err);
    throw new Error('Could not save categories to storage.');
  }
}

/**
 * Add a new category to storage.
 * @param category - Category to add
 * @returns The added category
 */
export async function addCategory(category: Category): Promise<Category> {
  try {
    const categories = await getCategories();
    categories.push(category);
    await saveCategories(categories);
    return category;
  } catch (err) {
    console.error('Storage addCategory failed:', err);
    throw err instanceof Error ? err : new Error('Could not add category.');
  }
}

/**
 * Update an existing category in storage.
 * @param category - Category with updated data
 * @returns The updated category
 */
export async function updateCategory(category: Category): Promise<Category> {
  try {
    const categories = await getCategories();
    const idx = categories.findIndex((c) => c && c.id === category.id);
    if (idx === -1) throw new Error('Category not found.');
    
    categories[idx] = { ...categories[idx], ...category }; // update the categories with new values (keep old values for fields that are not provided)
    await saveCategories(categories);
    return categories[idx];
  } catch (err) {
    console.error('Storage updateCategory failed:', err);
    throw err instanceof Error ? err : new Error('Could not update category.');
  }
}

/**
 * Delete a category from storage.
 * @param id - ID of category to delete
 */
export async function deleteCategory(id: string): Promise<void> {
  try {
    const categories = await getCategories();
    const next = categories.filter((c) => c && c.id !== id);
    if (next.length === categories.length) throw new Error('Category not found.');
    
    await saveCategories(next);
    
    // Also update tasks that use this category to remove the reference
    const tasks = await getTasks();
    const updatedTasks = tasks.map(task => {
      if (task.categoryId === id) {
        return { ...task, categoryId: undefined };
      }
      return task;
    });
    await saveTasks(updatedTasks);
  } catch (err) {
    console.error('Storage deleteCategory failed:', err);
    throw err instanceof Error ? err : new Error('Could not delete category.');
  }
}

// Storage API object for dependency injection
export const storageApi: StorageApi = {
  getTasks,
  saveTasks,
  addTask,
  updateTask,
  deleteTask,
  getCategories,
  saveCategories
};
