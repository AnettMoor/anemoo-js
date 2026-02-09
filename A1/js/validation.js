/*
  validation.js
  Purpose: Task validation, normalization, and id creation.
*/

'use strict';

/** @typedef {{id:string,title:string,description:string,status:string,priority:string,dueDate:string|null,tags:string[]}} Task */

export const Statuses = /** @type {const} */ (['todo', 'in-progress', 'done']);
export const Priorities = /** @type {const} */ (['low', 'medium', 'high']);

/** @param {unknown} value */
function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function createId() {
  // Not cryptographically strong; good enough for local tasks.
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Accepts date string in dd-mm-yyyy.
 * Returns normalized string (trimmed) or null.
 * @param {unknown} value
 */
function normalizeDueDate(value) {
  if (value == null) return null;
  if (typeof value !== 'string') throw new Error('Due date must be a string.');
  const s = value.trim();
  if (!s) return null;

  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(s);
  if (!m) throw new Error('Due date must be in format dd-mm-yyyy (e.g. 09-02-2026).');

  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  const dt = new Date(year, month - 1, day);
  if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) {
    throw new Error('Due date is not a valid date.');
  }

  return s;
}

/** @param {unknown} value */
function normalizeTags(value) {
  if (value == null) return [];
  if (Array.isArray(value)) {
    return value
      .filter((t) => typeof t === 'string')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  throw new Error('Tags must be an array of strings.');
}

/**
 * Normalize raw form input into a task-like object.
 * (Does not validate; use validateTask.)
 * @param {unknown} input
 */
export function normalizeTask(input) {
  if (!input || typeof input !== 'object') return /** @type {any} */ ({});
  // @ts-ignore
  const obj = input;

  return {
    id: typeof obj.id === 'string' ? obj.id.trim() : '',
    title: typeof obj.title === 'string' ? obj.title : '',
    description: typeof obj.description === 'string' ? obj.description : '',
    status: typeof obj.status === 'string' ? obj.status : '',
    priority: typeof obj.priority === 'string' ? obj.priority : '',
    dueDate: typeof obj.dueDate === 'string' ? obj.dueDate : '',
    tags: obj.tags,
  };
}

/**
 * Validate and normalize a task-like object.
 * @param {unknown} input
 * @param {{ allowId?: boolean }} [opts]
 * @returns {Task}
 */
export function validateTask(input, opts = {}) {
  if (!input || typeof input !== 'object') throw new Error('Task must be an object.');

  // @ts-ignore
  const obj = input;

  const id = opts.allowId && isNonEmptyString(obj.id) ? obj.id.trim() : createId();

  if (!isNonEmptyString(obj.title)) throw new Error('Title is required.');
  const title = obj.title.trim();

  const description = typeof obj.description === 'string' ? obj.description.trim() : '';

  if (!isNonEmptyString(obj.status)) throw new Error('Status is required.');
  const status = obj.status.trim();
  if (!Statuses.includes(status)) throw new Error(`Status must be one of: ${Statuses.join(', ')}.`);

  if (!isNonEmptyString(obj.priority)) throw new Error('Priority is required.');
  const priority = obj.priority.trim();
  if (!Priorities.includes(priority)) throw new Error(`Priority must be one of: ${Priorities.join(', ')}.`);

  const dueDate = normalizeDueDate(obj.dueDate);
  const tags = normalizeTags(obj.tags);

  return { id, title, description, status, priority, dueDate, tags };
}

/**
 * Validate tasks loaded from storage; drop malformed entries.
 * @param {unknown} raw
 * @returns {Task[]}
 */
export function sanitizeLoadedTasks(raw) {
  if (!Array.isArray(raw)) return [];
  /** @type {Task[]} */
  const out = [];
  for (const item of raw) {
    try {
      const t = validateTask(item, { allowId: true });
      out.push(t);
    } catch {
      // Drop malformed tasks.
    }
  }
  return out;
}
