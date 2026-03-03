/*
  validation.js
  Purpose: Task validation, normalization, and id creation.
*/

'use strict';

// describing the expected task
/** @typedef {{id:string,title:string,description:string,status:string,priority:string,dueDate:string|null,tags:string[]}} Task */

// task constants
export const Statuses = /** @type {const} */ (['todo', 'in-progress', 'done']);
export const Priorities = /** @type {const} */ (['low', 'medium', 'high']);

// checks if value is empty string or not. True/false
/** @param {unknown} value */
function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function createId() {
  // Not cryptographically strong; good enough for local tasks.
  // tostring 36 == base 36, which uses digits 0–9 and letters a–z.
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Accepts date string in dd-mm-yyyy.
 * Returns normalized string (trimmed) or null.
 * @param {unknown} value
 */
// validates input, throws errors to reject bad data
function normalizeDueDate(value) {
  if (value == null) return null;
  if (typeof value !== 'string') throw new Error('Due date must be a string.');
  const s = value.trim();
  if (!s) return null;

  // regex match dd-mm-yyyy exactly
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(s);
  if (!m) throw new Error('Due date must be in format dd-mm-yyyy (e.g. 09-02-2026).');

  // parse day/month/year numbers from capture groups
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  const dt = new Date(year, month - 1, day);  // create a JS Date(year, month-1, day) (months are 0-based)
  if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) { // validate if date is correct ex 31.02.2026 ei muutunud 02.03.2026
    throw new Error('Due date is not a valid date.');
  }

  return s;
}

// tag formatting
/** @param {unknown} value */
function normalizeTags(value) {
  if (value == null) return [];

  // see if its a string
  if (Array.isArray(value)) {
    return value
      .filter((t) => typeof t === 'string')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  // if its a string then: split, trim and drop empties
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
// trim and cast etc + provide defaults for missing fields (empty str '')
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
 * @param {unknown} input // typescript doesnt know what properties it has
 * @param {{ allowId?: boolean }} [opts]
 * @returns {Task}
 */
export function validateTask(input, opts = {}) {
  if (!input || typeof input !== 'object') throw new Error('Task must be an object.');

  // @ts-ignore
  const obj = input;

  // opts = create new task vs update a task. if allowid = true =>(no id provided) new task
  // when editing a task. allowid = false => task id stays the same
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

  // return task object
  // {} creates new js object
  return { id, title, description, status, priority, dueDate, tags };
}

/**
 * Validate tasks loaded from storage; drop malformed entries.
 * @param {unknown} raw
 * @returns {Task[]}
 */
// raw = data loaded from storage
export function sanitizeLoadedTasks(raw) {
  if (!Array.isArray(raw)) return [];
  /** @type {Task[]} */
  const out = [];
  for (const item of raw) { // loop through each item
    try {
      const t = validateTask(item, { allowId: true }); // try to validate it
      out.push(t); // if valid => add to output array
    } catch {
      // Drop malformed tasks.
    }
  }
  return out;
}
