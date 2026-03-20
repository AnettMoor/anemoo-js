/*
  taskManager.ts
  Purpose: Core app logic with TypeScript types - load/save tasks, render, filters, sorting, and event handlers.
*/

import type { Task, Category, Status, Priority, SortField, SortDirection, TaskStatistics, DomElements, CalendarApi } from './types.js';
import { CATEGORIES } from './types.js';
import { getTasks, saveTasks, addTask, deleteTask, updateTask } from './storage.js';
import { normalizeTask, sanitizeLoadedTasks, validateTask } from './validation.js';
import { 
  getDom, 
  clearMessage, 
  fillTaskForm, 
  readTaskForm, 
  renderMessage, 
  renderTaskList, 
  resetTaskForm,
  populateCategorySelect,
  populateFilterCategorySelect,
  populateDependsOnSelect,
  renderStatistics,
  getSortOptions,
  getFilterOptions,
  toggleRecurrenceFields,
  toggleCustomCategory
} from './ui.js';
import { 
  sortTasks, 
  calculateTaskStatistics,
  hasUnmetDependencies,
  daysUntilDue
} from './utilities.js';

/**
 * Check if a value is a non-empty string.
 */
function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * DATE QUERY NORMALIZATION
 * Try to parse a date-like query and normalize it to DD-MM-YYYY.
 */
function normalizeDateQuery(q: string): string | null {
  const s = (q || '').trim();
  if (!s) return null;

  // YYYY-MM-DD convert to DD-MM-YYYY
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) {
    const yyyy = iso[1];
    const mm = iso[2].padStart(2, '0');
    const dd = iso[3].padStart(2, '0');
    // Backticks are "extended functionality" quotes - allow to embed variables and expressions into a string by wrapping them in ${…}
    return `${dd}-${mm}-${yyyy}`;
  }

  // DD[-./]MM[-./]YYYY convert to expected
  const dmy = s.match(/^(\d{1,2})[\-./](\d{1,2})[\-./](\d{4})$/);
  if (dmy) {
    const dd = dmy[1].padStart(2, '0'); //pad the beginning of a string until it matches len (2. pad with '0')
    const mm = dmy[2].padStart(2, '0');
    const yyyy = dmy[3];
    return `${dd}-${mm}-${yyyy}`;
  }

  // DDMMYYYY convert to expected
  const compact = s.match(/^(\d{2})(\d{2})(\d{4})$/); // format without dashes etc
  if (compact) {
    const dd = compact[1];
    const mm = compact[2];
    const yyyy = compact[3];
    return `${dd}-${mm}-${yyyy}`;
  }

  return null;
}

/**
 * Check if task matches search query.
 */
function taskMatchesQuery(task: Task, q: string): boolean {
  if (!q) return true;

  // Smart due-date search
  const normalizedDate = normalizeDateQuery(q);
  if (normalizedDate) {
    return (task.dueDate || '') === normalizedDate;
  }

  // Search in title, description, due date, and tags
  const hay = `${task.title}\n${task.description}\n${task.dueDate || ''}\n${task.tags.join(' ')}`.toLowerCase();
  return hay.includes(q);
}

/**
 * Apply filters to tasks.
 */
function applyFilters(
  tasks: Task[], 
  filters: { search: string; status: string; priority: string; categoryId: string }
): Task[] {
  const { search, status, priority, categoryId } = filters;
  
  return tasks.filter((t) => {
    if (status && t.status !== status) return false;
    if (priority && t.priority !== priority) return false;
    
    // Category filter logic:
    // - Empty string ("") = "All" - show all tasks
    // - "__uncategorized__" = show only tasks without a category
    // - Any other value = show only tasks with that specific category ID
    if (categoryId) {
      if (categoryId === '__uncategorized__') {
        // Show only tasks without a category
        if (t.categoryId) return false;
      } else {
        // Show only tasks with the selected category
        if (t.categoryId !== categoryId) return false;
      }
    }
    
    if (!taskMatchesQuery(t, search.toLowerCase())) return false;
    return true;
  });
}

/**
 * Create the task manager.
 */
export function createTaskManager(deps?: { dom?: DomElements; calendar?: CalendarApi }) {
  const dom = deps?.dom ?? getDom();

  let allTasks: Task[] = [];
  let allCategories: Category[] = [];
  let currentEditingId: string | null = null;

  /**
   * Render the task list with current filters and sorting.
   */
  function render(): void {
    const filters = getFilterOptions(dom);
    const sortOptions = getSortOptions(dom);
    
    // Apply filters
    let visible = applyFilters(allTasks, filters);
    
    // Apply sorting
    visible = sortTasks(visible, sortOptions.field, sortOptions.direction);
    
    // Render task list
    renderTaskList(dom, visible, allCategories);
    
    // Calculate and render statistics
    const stats = calculateTaskStatistics(allTasks, allCategories);
    renderStatistics(dom, stats, allCategories);
  }

  /**
   * Load tasks and categories from storage.
   */
  async function load(): Promise<void> {
    clearMessage(dom);
    try {
      // Load tasks
      const raw = await getTasks();
      const sanitized = sanitizeLoadedTasks(raw);

      // If storage had malformed tasks, rewrite with sanitized list
      if (Array.isArray(raw) && sanitized.length !== raw.length) {
        await saveTasks(sanitized);
      }

      //prevent crashes, storage is automatically cleaned for next load
      allTasks = sanitized;
      
      // Load categories
      allCategories = CATEGORIES;
      
      // Populate category selects
      populateCategorySelect(dom, allCategories);
      populateFilterCategorySelect(dom, allCategories);
      
      render();
    } catch (err) {
      renderMessage(
        'error', 
        err instanceof Error ? err.message : 'Failed to load tasks.', 
        dom
      );
      allTasks = [];
      render();
    }
  }

  /**
   * Handle form submission.
   */
  async function onSubmit(e: Event): Promise<void> {
    e.preventDefault();
    clearMessage(dom);

    try {
      // Build recurrence rule if recurring
      const rawForm = readTaskForm(dom);
      const isRecurring = rawForm.isRecurring as boolean;
      
      let recurrenceRule: import('./types.js').RecurrenceRule | undefined;
      if (isRecurring) {
        recurrenceRule = {
          frequency: rawForm.recurrenceFrequency as import('./types.js').RecurrenceFrequency,
          interval: rawForm.recurrenceInterval as number,
          endDate: rawForm.recurrenceEndDate as string || undefined
        };
      }
      
      const formData = {
        ...rawForm, // ... expand an object or array into individual elements
        isRecurring,
        recurrenceRule
      };
      
      const normalized = normalizeTask(formData, allTasks);
      const isEdit = isNonEmptyString(normalized.id);

      if (isEdit) {
        const validated = validateTask(normalized, { allowId: true }, allTasks);
        await updateTask(validated);
        renderMessage('success', 'Task updated.', dom);
      } else {
        const validated = validateTask(normalized, { allowId: false }, allTasks);
        await addTask(validated);
        renderMessage('success', 'Task added.', dom);
      }

      resetTaskForm(dom);
      await load();
    } catch (err) {
      renderMessage(
        'error', 
        err instanceof Error ? err.message : 'Could not save task.', 
        dom
      );
    }
  }

  /**
   * Handle clicks on task list items.
   */
  async function onListClick(e: Event): Promise<void> {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    // Find button with data-action
    const btn = target.closest('button[data-action]');
    if (!btn) return;

    // Find task card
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
      
      currentEditingId = task.id;
      fillTaskForm(dom, task);
      
      // Populate depends-on select with other tasks
      populateDependsOnSelect(dom, allTasks, task.id);
      
      deps?.calendar?.syncViewToInput();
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
        renderMessage(
          'error', 
          err instanceof Error ? err.message : 'Could not delete task.', 
          dom
        );
      }
    }

    if (action === 'complete') {
      const task = allTasks.find((t) => t.id === id);
      if (!task) {
        renderMessage('error', 'Task not found.', dom);
        return;
      }

      try {
        await updateTask({ ...task, status: 'done' });
        renderMessage('success', 'Task marked as completed.', dom);
        await load();
      } catch (err) {
        renderMessage(
          'error', 
          err instanceof Error ? err.message : 'Could not complete task.', 
          dom
        );
      }
    }

    if (action === 'uncomplete') {
      const task = allTasks.find((t) => t.id === id);
      if (!task) {
        renderMessage('error', 'Task not found.', dom);
        return;
      }

      try {
        await updateTask({ ...task, status: 'todo' });
        renderMessage('success', 'Task marked as incomplete.', dom);
        await load();
      } catch (err) {
        renderMessage(
          'error', 
          err instanceof Error ? err.message : 'Could not mark task as incomplete.', 
          dom
        );
      }
    }
  }

  /**
   * Handle filter/search changes.
   */
  function onFiltersChanged(): void {
    render();
  }

  /**
   * Handle sort changes.
   */
  function onSortChanged(): void {
    render();
  }

  /**
   * Clear all filters.
   */
  function onClearFilters(): void {
    if (dom.search) dom.search.value = '';
    if (dom.filterStatus) dom.filterStatus.value = '';
    if (dom.filterPriority) dom.filterPriority.value = '';
    if (dom.filterCategory) dom.filterCategory.value = '';
    if (dom.sortField) dom.sortField.value = 'dueDate';
    if (dom.sortDirection) dom.sortDirection.value = 'asc';
    render();
  }

  /**
   * Handle recurring checkbox change.
   */
  function onRecurringChange(): void {
    if (dom.isRecurring) {
      toggleRecurrenceFields(dom, dom.isRecurring.checked);
    }
  }

  /**
   * Handle category dropdown change.
   */
  function onCategoryChange(): void {
    if (dom.category) {
      const isCustom = dom.category.value === '__custom__';
      toggleCustomCategory(dom, isCustom);
    }
  }

  /**
   * Initialize the task manager.
   */
  function init(): void {
    // Verify required DOM elements
    const required = [
      dom.form, 
      dom.resetBtn, 
      dom.list, 
      dom.search, 
      dom.filterStatus, 
      dom.filterPriority,
      dom.clearFiltersBtn
    ];
    
    if (required.some(el => !el)) {
      throw new Error('Missing required DOM elements.');
    }

    // Add event listeners
    dom.form!.addEventListener('submit', onSubmit);
    dom.resetBtn!.addEventListener('click', () => {
      clearMessage(dom);
      resetTaskForm(dom);
      currentEditingId = null;
    });

    dom.list!.addEventListener('click', onListClick);

    // Filter listeners
    dom.search!.addEventListener('input', onFiltersChanged);
    dom.filterStatus!.addEventListener('change', onFiltersChanged);
    dom.filterPriority!.addEventListener('change', onFiltersChanged);
    dom.filterCategory?.addEventListener('change', onFiltersChanged);
    
    // Sort listeners
    dom.sortField?.addEventListener('change', onSortChanged);
    dom.sortDirection?.addEventListener('change', onSortChanged);
    
    // Clear filters
    dom.clearFiltersBtn!.addEventListener('click', onClearFilters);
    
    // Recurring checkbox
    dom.isRecurring?.addEventListener('change', onRecurringChange);
    
    // Category dropdown
    dom.category?.addEventListener('change', onCategoryChange);

    // Initial form state
    resetTaskForm(dom);
    
    // Load tasks from storage
    load();
  }

  // call init, create and return object with methods
  return { init, load, render };
}
