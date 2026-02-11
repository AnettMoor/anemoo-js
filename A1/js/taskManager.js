/*
  taskManager.js
  Purpose: Core app logic (load/save tasks, render, filters, and event handlers).
*/

'use strict';

import { addTask, deleteTask, getTasks, saveTasks, updateTask } from './storage.js';
import { normalizeTask, sanitizeLoadedTasks, validateTask } from './validation.js';
import {
  clearMessage,
  fillTaskForm,
  getDom,
  readTaskForm,
  renderMessage,
  renderTaskList,
  resetTaskForm,
} from './ui.js';

/** @typedef {{id:string,title:string,description:string,status:string,priority:string,dueDate:string|null,tags:string[]}} Task */

/** @param {unknown} value */
function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Try to parse a date-like query and normalize it to DD-MM-YYYY.
 * Accepts:
 * - DD-MM-YYYY
 * - DD.MM.YYYY
 * - DD/MM/YYYY
 * - DDMMYYYY
 * - YYYY-MM-DD (common ISO input)
 *
 * Returns null if the query doesn't look like a date.
 * @param {string} q
 * @returns {string|null}
 */
function normalizeDateQuery(q) {
  const s = (q || '').trim();
  if (!s) return null;

  // YYYY-MM-DD
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) {
    const yyyy = iso[1];
    const mm = iso[2].padStart(2, '0');
    const dd = iso[3].padStart(2, '0');
    return `${dd}-${mm}-${yyyy}`;
  }

  // DD[-./]MM[-./]YYYY
  const dmy = s.match(/^(\d{1,2})[\-./](\d{1,2})[\-./](\d{4})$/);
  if (dmy) {
    const dd = dmy[1].padStart(2, '0');
    const mm = dmy[2].padStart(2, '0');
    const yyyy = dmy[3];
    return `${dd}-${mm}-${yyyy}`;
  }

  // DDMMYYYY
  const compact = s.match(/^(\d{2})(\d{2})(\d{4})$/);
  if (compact) {
    const dd = compact[1];
    const mm = compact[2];
    const yyyy = compact[3];
    return `${dd}-${mm}-${yyyy}`;
  }

  return null;
}

/**
 * @param {Task} task
 * @param {string} q
 */
function taskMatchesQuery(task, q) {
  if (!q) return true;

  // Smart due-date search: if query looks like a date, match normalized date against dueDate.
  const normalizedDate = normalizeDateQuery(q);
  if (normalizedDate) {
    return (task.dueDate || '') === normalizedDate;
  }

  const hay = `${task.title}\n${task.description}\n${task.dueDate || ''}\n${task.tags.join(' ')}`.toLowerCase();
  return hay.includes(q);
}

/**
 * @param {ReturnType<typeof getDom>} dom
 * @param {Task[]} tasks
 */
function applyViewFilters(dom, tasks) {
  const q = (dom.search?.value || '').trim().toLowerCase();
  const fs = (dom.filterStatus?.value || '').trim();
  const fp = (dom.filterPriority?.value || '').trim();

  return tasks.filter((t) => {
    if (fs && t.status !== fs) return false;
    if (fp && t.priority !== fp) return false;
    if (!taskMatchesQuery(t, q)) return false;
    return true;
  });
}

export function createTaskManager(deps) {
  const dom = deps?.dom ?? getDom();

  /** @type {Task[]} */
  let allTasks = [];

  function render() {
    const visible = applyViewFilters(dom, allTasks);
    renderTaskList(dom, visible);
  }

  async function load() {
    clearMessage(dom);
    try {
      const raw = await getTasks();
      const sanitized = sanitizeLoadedTasks(raw);

      // If storage had malformed tasks, rewrite with sanitized list.
      if (Array.isArray(raw) && sanitized.length !== raw.length) {
        await saveTasks(sanitized);
      }

      allTasks = sanitized;
      render();
    } catch (err) {
      renderMessage('error', err instanceof Error ? err.message : 'Failed to load tasks.', dom);
      allTasks = [];
      render();
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    clearMessage(dom);

    try {
      const raw = normalizeTask(readTaskForm(dom));
      const isEdit = isNonEmptyString(raw.id);

      if (isEdit) {
        const validated = validateTask(raw, { allowId: true });
        await updateTask(validated);
        renderMessage('success', 'Task updated.', dom);
      } else {
        const validated = validateTask(raw, { allowId: false });
        await addTask(validated);
        renderMessage('success', 'Task added.', dom);
      }

      resetTaskForm(dom);
      await load();
    } catch (err) {
      renderMessage('error', err instanceof Error ? err.message : 'Could not save task.', dom);
    }
  }

  async function onListClick(e) {
    const target = /** @type {HTMLElement|null} */ (e.target);
    if (!target) return;

    const btn = target.closest('button[data-action]');
    if (!btn) return;

    const action = btn.getAttribute('data-action');
    const card = btn.closest('.task');
    const id = card?.getAttribute('data-id');
    if (!id) return;

    clearMessage(dom);

    if (action === 'edit') {
      const task = allTasks.find((t) => t.id === id);
      if (!task) {
        renderMessage('error', 'Task not found.', dom);
        return;
      }
      fillTaskForm(dom, task);
      deps?.calendar?.syncViewToInput?.();
      return;
    }

    if (action === 'delete') {
      const task = allTasks.find((t) => t.id === id);
      const title = task ? `"${task.title}"` : 'this task';
      const ok = window.confirm(`Delete ${title}?`);
      if (!ok) return;

      try {
        await deleteTask(id);
        renderMessage('success', 'Task deleted.', dom);
        await load();
      } catch (err) {
        renderMessage('error', err instanceof Error ? err.message : 'Could not delete task.', dom);
      }
    }
  }

  function onFiltersChanged() {
    render();
  }

  function onClearFilters() {
    if (dom.search) dom.search.value = '';
    if (dom.filterStatus) dom.filterStatus.value = '';
    if (dom.filterPriority) dom.filterPriority.value = '';
    render();
  }

  function init() {
    if (!dom.form || !dom.resetBtn || !dom.list || !dom.search || !dom.filterStatus || !dom.filterPriority || !dom.clearFiltersBtn) {
      throw new Error('Missing required DOM elements.');
    }

    dom.form.addEventListener('submit', onSubmit);
    dom.resetBtn.addEventListener('click', () => {
      clearMessage(dom);
      resetTaskForm(dom);
    });

    dom.list.addEventListener('click', onListClick);

    dom.search.addEventListener('input', onFiltersChanged);
    dom.filterStatus.addEventListener('change', onFiltersChanged);
    dom.filterPriority.addEventListener('change', onFiltersChanged);
    dom.clearFiltersBtn.addEventListener('click', onClearFilters);

    resetTaskForm(dom);
    load();
  }

  return { init, load, render };
}
