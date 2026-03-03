/*
  validation.ts
  Purpose: Task validation, normalization, and ID creation with TypeScript types.
*/

import type { Task, Status, Priority, RecurrenceFrequency, RecurrenceRule, TaskFormData } from './types.js';
import { STATUSES, PRIORITIES, RECURRENCE_FREQUENCIES } from './types.js';
import { generateId, parseDate } from './utilities.js';

/**
 * Check if a value is a non-empty string.
 * @param value - Value to check
 * @returns True if non-empty string
 */
function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Create a new unique task ID.
 * @returns Unique ID string
 */
export function createId(): string {
  return generateId();
}

/**
 * Normalize due date string to DD-MM-YYYY format.
 * @param value - Raw due date value
 * @returns Normalized date string or null
 */
function normalizeDueDate(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value !== 'string') throw new Error('Due date must be a string.');
  
  const s = value.trim();
  if (!s) return null;

  // Validate DD-MM-YYYY format
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(s);
  if (!match) throw new Error('Due date must be in format dd-mm-yyyy (e.g. 09-02-2026).');

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw new Error('Due date is not a valid date.');
  }

  return s;
}

/**
 * Normalize tags from various input formats.
 * @param value - Raw tags value
 * @returns Array of tag strings
 */
function normalizeTags(value: unknown): string[] {
  if (value == null) return [];

  // If already an array
  if (Array.isArray(value)) {
    return value
      .filter((t): t is string => typeof t === 'string') //keep only strings
      .map((t) => t.trim()) //trim whitespace
      .filter(Boolean); //remove empties(falsy)
  }
  
  // If string, split by comma
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((t) => t.trim()) //remove whitespace
      .filter(Boolean);
  }
  
  throw new Error('Tags must be an array of strings.');
}

/**
 * Normalize recurrence rule.
 * @param value - Raw recurrence value
 * @returns RecurrenceRule or undefined
 */
function normalizeRecurrenceRule(value: unknown): RecurrenceRule | undefined {
  if (!value || typeof value !== 'object') return undefined;
  
  //partial = all properties of a type are optional, ok with being undefined
  const rule = value as Partial<RecurrenceRule>;
  
  if (!rule.frequency) return undefined;
  
  if (!RECURRENCE_FREQUENCIES.includes(rule.frequency)) {
    throw new Error(`Recurrence frequency must be one of: ${RECURRENCE_FREQUENCIES.join(', ')}.`);
  }
  
  const interval = typeof rule.interval === 'number' ? rule.interval : 1;
  if (interval < 1) throw new Error('Recurrence interval must be at least 1.');
  
  let endDate: string | undefined;
  if (rule.endDate) {
    endDate = normalizeDueDate(rule.endDate) ?? undefined;
  }
  
  return {
    frequency: rule.frequency,
    interval,
    endDate
  };
}

/**
 * Normalize dependsOn array.
 * @param value - Raw dependsOn value
 * @param tasks - Array of existing tasks for title-to-id lookup
 * @returns Array of task IDs
 */
function normalizeDependsOn(value: unknown, tasks?: Task[]): string[] {
  if (!value) return [];
  
  // If it's a string (from text input), split by comma
  if (typeof value === 'string') {
    return value
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)
      .map(item => {
        // If tasks array is provided, try to find by title first
        if (tasks && tasks.length > 0) {
          const foundByTitle = tasks.find(t => t.title.toLowerCase() === item.toLowerCase());
          if (foundByTitle) {
            return foundByTitle.id;
          }
        }
        // Otherwise, treat as ID (backward compatibility)
        return item;
      });
  }
  
  // If it's already an array
  if (Array.isArray(value)) {
    return value
      .filter((id): id is string => typeof id === 'string')
      .map(id => id.trim())
      .filter(Boolean);
  }
  
  return [];
}

/**
 * Normalize raw form input into a task-like object.
 * @param input - Raw form data
 * @param tasks - Array of existing tasks for title-to-id lookup
 * @returns Normalized task object
 */
export function normalizeTask(input: unknown, tasks?: Task[]): Partial<Task> {
  if (!input || typeof input !== 'object') return {};
  
  const obj = input as Record<string, unknown>;

  return {
    id: typeof obj.id === 'string' ? obj.id.trim() : '',
    title: typeof obj.title === 'string' ? obj.title : '',
    description: typeof obj.description === 'string' ? obj.description : '',
    status: (typeof obj.status === 'string' ? obj.status : '') as Status,
    priority: (typeof obj.priority === 'string' ? obj.priority : '') as Priority,
    dueDate: typeof obj.dueDate === 'string' ? obj.dueDate : '',
    tags: normalizeTags(obj.tags),
    categoryId: typeof obj.categoryId === 'string' ? obj.categoryId.trim() : undefined,
    isRecurring: typeof obj.isRecurring === 'boolean' ? obj.isRecurring : 
                 typeof obj.isRecurring === 'string' ? obj.isRecurring === 'true' : false,
    recurrenceRule: normalizeRecurrenceRule(obj.recurrenceRule),
    dependsOn: normalizeDependsOn(obj.dependsOn, tasks)
  };
}

/**
 * Validate and normalize a task-like object.
 * @param input - Raw task input
 * @param options - Validation options
 * @param tasks - Array of existing tasks for title-to-id lookup
 * @returns Validated Task object
 */
export function validateTask(input: unknown, options: { allowId?: boolean } = {}, tasks?: Task[]): Task {
  if (!input || typeof input !== 'object') throw new Error('Task must be an object.');
  
  const obj = input as Record<string, unknown>;

  // Generate or validate ID
  const id = options.allowId && isNonEmptyString(obj.id) 
    ? obj.id.trim() 
    : createId();

  // Validate title
  if (!isNonEmptyString(obj.title)) throw new Error('Title is required.');
  const title = (obj.title as string).trim();

  // Validate description
  const description = typeof obj.description === 'string' ? (obj.description as string).trim() : '';

  // Validate status
  if (!isNonEmptyString(obj.status)) throw new Error('Status is required.');
  const status = (obj.status as string).trim() as Status;
  if (!STATUSES.includes(status)) throw new Error(`Status must be one of: ${STATUSES.join(', ')}.`);

  // Validate priority
  if (!isNonEmptyString(obj.priority)) throw new Error('Priority is required.');
  const priority = (obj.priority as string).trim() as Priority;
  if (!PRIORITIES.includes(priority)) throw new Error(`Priority must be one of: ${PRIORITIES.join(', ')}.`);

  // Validate due date
  const dueDate = normalizeDueDate(obj.dueDate);

  // Validate tags
  const tags = normalizeTags(obj.tags);

  // Validate category (optional) - now text input stores category name
  const categoryId = isNonEmptyString(obj.categoryId) ? (obj.categoryId as string).trim() : undefined;

  // Validate recurring
  const isRecurring = typeof obj.isRecurring === 'boolean' ? obj.isRecurring : false;

  // Validate recurrence rule
  let recurrenceRule: RecurrenceRule | undefined;
  if (isRecurring) {
    recurrenceRule = normalizeRecurrenceRule(obj.recurrenceRule);
    if (!recurrenceRule) throw new Error('Recurrence rule is required for recurring tasks.');
  }

  // Validate dependsOn
  const dependsOn = normalizeDependsOn(obj.dependsOn, tasks);

  return { 
    id, 
    title, 
    description, 
    status, 
    priority, 
    dueDate, 
    tags,
    categoryId,
    isRecurring,
    recurrenceRule,
    dependsOn
  };
}

/**
 * Validate tasks loaded from storage; drop malformed entries.
 * @param raw - Raw data from storage
 * @returns Array of valid tasks
 */
export function sanitizeLoadedTasks(raw: unknown): Task[] {
  if (!Array.isArray(raw)) return [];
  
  const out: Task[] = [];
  for (const item of raw) {
    try {
      const task = validateTask(item, { allowId: true });
      out.push(task);
    } catch {
      // Drop malformed tasks
    }
  }
  return out;
}

/**
 * Validate a category.
 * @param input - Raw category input
 * @param options - Validation options
 * @returns Validated Category object
 */
export function validateCategory(
  input: unknown, 
  options: { allowId?: boolean } = {}
): import('./types.js').Category {
  if (!input || typeof input !== 'object') throw new Error('Category must be an object.');
  
  const obj = input as Record<string, unknown>;
  
  const id = options.allowId && isNonEmptyString(obj.id)
    ? obj.id.trim()
    : generateId();
    
  if (!isNonEmptyString(obj.name)) throw new Error('Category name is required.');
  const name = (obj.name as string).trim();
  
  if (!isNonEmptyString(obj.color)) throw new Error('Category color is required.');
  const color = (obj.color as string).trim();
  
  let defaultPriority: Priority | undefined;
  if (obj.defaultPriority) {
    defaultPriority = (obj.defaultPriority as string).trim() as Priority;
    if (!PRIORITIES.includes(defaultPriority)) {
      throw new Error(`Default priority must be one of: ${PRIORITIES.join(', ')}.`);
    }
  }
  
  return { id, name, color, defaultPriority };
}

/**
 * Validate categories from storage.
 * @param raw - Raw data from storage
 * @returns Array of valid categories
 */
export function sanitizeLoadedCategories(raw: unknown): import('./types.js').Category[] {
  if (!Array.isArray(raw)) return [];
  
  const out: import('./types.js').Category[] = [];
  for (const item of raw) {
    try {
      const category = validateCategory(item, { allowId: true });
      out.push(category);
    } catch {
      // Drop malformed categories
    }
  }
  return out;
}
