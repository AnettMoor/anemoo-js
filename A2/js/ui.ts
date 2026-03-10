/*
  ui.ts
  Purpose: DOM references, message rendering, and task form helpers with TypeScript types.
*/

// import type definitions from types.ts for type checking
import type { Task, Category, Status, Priority, DomElements, SortField, SortDirection, TaskStatistics } from './types.js';
import { 
  escapeHtml, 
  daysUntilDue, 
  formatDueInLabel, 
  badgeClassForStatus, 
  badgeClassForPriority,
  hasUnmetDependencies,
  getUnmetDependencyTitles
} from './utilities.js';

/**
 * Get DOM element references.
 * @returns DomElements object with all element references
 */
// get all DOM element references
// "as" = cast to ensure element type
export function getDom(): DomElements {
  return {
    message: document.getElementById('message') as HTMLDivElement | null, //conteiners, sections, msg box
    form: document.getElementById('taskForm') as HTMLFormElement | null,
    taskId: document.getElementById('taskId') as HTMLInputElement | null, //text fields, checkboxes
    title: document.getElementById('title') as HTMLInputElement | null,
    description: document.getElementById('description') as HTMLTextAreaElement | null, //multi line text input
    status: document.getElementById('status') as HTMLSelectElement | null, //dropdowns
    priority: document.getElementById('priority') as HTMLSelectElement | null,
    dueDate: document.getElementById('dueDate') as HTMLInputElement | null,
    tags: document.getElementById('tags') as HTMLInputElement | null,
    category: document.getElementById('category') as HTMLSelectElement | null,
    categoryCustom: document.getElementById('categoryCustom') as HTMLInputElement | null,
    isRecurring: document.getElementById('isRecurring') as HTMLInputElement | null,
    recurrenceFrequency: document.getElementById('recurrenceFrequency') as HTMLSelectElement | null,
    recurrenceInterval: document.getElementById('recurrenceInterval') as HTMLInputElement | null,
    recurrenceEndDate: document.getElementById('recurrenceEndDate') as HTMLInputElement | null,
    dependsOn: document.getElementById('dependsOn') as HTMLInputElement | null,
    saveBtn: document.getElementById('saveBtn') as HTMLButtonElement | null, //buttons
    resetBtn: document.getElementById('resetBtn') as HTMLButtonElement | null,
    list: document.getElementById('taskList') as HTMLDivElement | null,
    countPill: document.getElementById('countPill') as HTMLDivElement | null,
    search: document.getElementById('search') as HTMLInputElement | null,
    filterStatus: document.getElementById('filterStatus') as HTMLSelectElement | null,
    filterPriority: document.getElementById('filterPriority') as HTMLSelectElement | null,
    filterCategory: document.getElementById('filterCategory') as HTMLSelectElement | null,
    sortField: document.getElementById('sortField') as HTMLSelectElement | null,
    sortDirection: document.getElementById('sortDirection') as HTMLSelectElement | null,
    clearFiltersBtn: document.getElementById('clearFiltersBtn') as HTMLButtonElement | null,
    statsSection: document.getElementById('statsSection') as HTMLDivElement | null,
    statsTotal: document.getElementById('statsTotal') as HTMLSpanElement | null, //inline text, stats display
    statsCompleted: document.getElementById('statsCompleted') as HTMLSpanElement | null,
    statsOverdue: document.getElementById('statsOverdue') as HTMLSpanElement | null,
    statsByPriority: document.getElementById('statsByPriority') as HTMLUListElement | null, // unordered lists
    statsByCategory: document.getElementById('statsByCategory') as HTMLUListElement | null,
    // Calendar elements
    dueDateBtn: document.getElementById('dueDateBtn') as HTMLButtonElement | null,
    calendarPopover: document.getElementById('calendarPopover') as HTMLDivElement | null,
    calPrev: document.getElementById('calPrev') as HTMLButtonElement | null,
    calNext: document.getElementById('calNext') as HTMLButtonElement | null,
    calTitle: document.getElementById('calTitle') as HTMLDivElement | null,
    calGrid: document.getElementById('calGrid') as HTMLDivElement | null,
    calToday: document.getElementById('calToday') as HTMLButtonElement | null,
    calClear: document.getElementById('calClear') as HTMLButtonElement | null,
    dueDatePicker: document.getElementById('dueDatePicker') as HTMLDivElement | null
  };
}

/**
 * Render a message to the UI. error/success message
 * @param type - Message type ('error', 'success', or empty)
 * @param text - Message text
 * @param dom - DOM elements object
 */
export function renderMessage(type: 'error' | 'success' | '', text: string, dom: DomElements): void {
  if (!dom.message) return; //checks for null
  
  dom.message.hidden = false;
  dom.message.classList.remove('error', 'success'); //clear previous styling
  if (type) dom.message.classList.add(type); //add class if provided
  dom.message.textContent = text; //set msg text
}

/**
 * Clear the message display.
 * @param dom - DOM elements object
 */
export function clearMessage(dom: DomElements): void {
  if (!dom.message) return;
  
  dom.message.hidden = true;
  dom.message.textContent = '';
  dom.message.classList.remove('error', 'success');
}

/**
 * Set the form mode (create or edit).
 * @param dom - DOM elements object
 * @param mode - 'create' or 'edit'
 */
export function setFormMode(dom: DomElements, mode: 'create' | 'edit'): void {
  if (!dom.saveBtn) return;
  dom.saveBtn.textContent = mode === 'edit' ? 'Update task' : 'Add task';
}

/**
 * Read raw task data from the form.
 * @param dom - DOM elements object
 * @returns Form data object
 */
// fn returns an object where all keys are strings and all values are unknown
export function readTaskForm(dom: DomElements): Record<string, unknown> {
  // Handle category: if "__custom__" is selected, use the custom input value
  // custom categories
  let categoryId = dom.category?.value ?? '';
  if (categoryId === '__custom__') {
    categoryId = dom.categoryCustom?.value ?? '';
  }
  // build an object conataining all form values
  // returns unchecked boxes as false
  return {
    id: dom.taskId?.value ?? '',
    title: dom.title?.value ?? '',
    description: dom.description?.value ?? '',
    status: dom.status?.value ?? '',
    priority: dom.priority?.value ?? '',
    dueDate: dom.dueDate?.value ?? '',
    tags: dom.tags?.value ?? '',
    categoryId,
    isRecurring: dom.isRecurring?.checked ?? false,
    recurrenceFrequency: dom.recurrenceFrequency?.value ?? 'weekly',
    recurrenceInterval: dom.recurrenceInterval?.value ? parseInt(dom.recurrenceInterval.value, 10) : 1,
    recurrenceEndDate: dom.recurrenceEndDate?.value ?? '',
    // converts "depends on" string => array
    dependsOn: dom.dependsOn?.value ? [dom.dependsOn.value] : []
  };
}

/**
 * Reset all form fields to default values.
 * @param dom - DOM elements object
 */
export function resetTaskForm(dom: DomElements): void {
  if (dom.taskId) dom.taskId.value = '';
  if (dom.title) dom.title.value = '';
  if (dom.description) dom.description.value = '';
  if (dom.status) dom.status.value = '';
  if (dom.priority) dom.priority.value = '';
  if (dom.dueDate) dom.dueDate.value = '';
  if (dom.tags) dom.tags.value = '';
  if (dom.category) dom.category.value = '';
  if (dom.categoryCustom) {
    dom.categoryCustom.value = '';
    dom.categoryCustom.style.display = 'none';
  }
  if (dom.isRecurring) dom.isRecurring.checked = false;
  if (dom.recurrenceFrequency) dom.recurrenceFrequency.value = 'weekly';
  if (dom.recurrenceInterval) dom.recurrenceInterval.value = '1';
  if (dom.recurrenceEndDate) dom.recurrenceEndDate.value = '';
  if (dom.dependsOn) dom.dependsOn.value = '';
  
  // Hide recurrence fields
  toggleRecurrenceFields(dom, false);
  
  setFormMode(dom, 'create');
}

/**
 * Toggle recurrence field visibility.
 * @param dom - DOM elements object
 * @param show - Whether to show recurrence fields
 */
export function toggleRecurrenceFields(dom: DomElements, show: boolean): void {
  const recurrenceSection = document.getElementById('recurrenceSection');
  if (recurrenceSection) {
    recurrenceSection.hidden = !show;
  }
}

/**
 * Toggle custom category input visibility based on select value.
 * @param dom - DOM elements object
 * @param showCustom - Whether to show custom input
 */
export function toggleCustomCategory(dom: DomElements, showCustom: boolean): void {
  if (dom.categoryCustom) {
    dom.categoryCustom.style.display = showCustom ? 'block' : 'none';
  }
}

/**
 * Fill form with task data for editing.
 * @param dom - DOM elements object
 * @param task - Task to edit
 */
export function fillTaskForm(dom: DomElements, task: Task): void {
  // check if element exist before using it = prevent runtime errors
  if (dom.taskId) dom.taskId.value = task.id;
  if (dom.title) dom.title.value = task.title;
  if (dom.description) dom.description.value = task.description;
  if (dom.status) dom.status.value = task.status;
  if (dom.priority) dom.priority.value = task.priority;
  if (dom.dueDate) dom.dueDate.value = task.dueDate ?? '';
  if (dom.tags) dom.tags.value = task.tags.join(', '); // convert array of tags into a single comma seperated string for txt input
  
  // Handle category - check if it's a preset category or custom
  if (dom.category) {
    const categoryId = task.categoryId ?? '';
    const presetCategories = ['c_work', 'c_personal', 'c_health', 'c_shopping'];
    
    // preset categories
    if (presetCategories.includes(categoryId)) {
      dom.category.value = categoryId;
      if (dom.categoryCustom) {
        dom.categoryCustom.value = '';
        dom.categoryCustom.style.display = 'none';
      }
    } else if (categoryId) {
      // Custom category
      dom.category.value = '__custom__';
      if (dom.categoryCustom) {
        dom.categoryCustom.value = categoryId;
        dom.categoryCustom.style.display = 'block';
      }
      // if not category = clear the select and hide+clear custom input
    } else {
      dom.category.value = '';
      if (dom.categoryCustom) {
        dom.categoryCustom.value = '';
        dom.categoryCustom.style.display = 'none';
      }
    }
  }
  
  // if reoccuring checkbox exists, check its state
  if (dom.isRecurring) dom.isRecurring.checked = task.isRecurring ?? false;
  
  // if reccurancerule exists: populate recurrence frequency, interval, and end date from that rule.
  if (task.recurrenceRule) {
    if (dom.recurrenceFrequency) dom.recurrenceFrequency.value = task.recurrenceRule.frequency;
    if (dom.recurrenceInterval) dom.recurrenceInterval.value = String(task.recurrenceRule.interval);
    if (dom.recurrenceEndDate) dom.recurrenceEndDate.value = task.recurrenceRule.endDate ?? '';
  } else {
    if (dom.recurrenceFrequency) dom.recurrenceFrequency.value = 'weekly';
    if (dom.recurrenceInterval) dom.recurrenceInterval.value = '1';
    if (dom.recurrenceEndDate) dom.recurrenceEndDate.value = '';
  }
  
  // Set dependsOn (single select for now)
  if (dom.dependsOn && task.dependsOn && task.dependsOn.length > 0) {
    dom.dependsOn.value = task.dependsOn[0]; // select the first dependency
  } else if (dom.dependsOn) { // if no dependecies-leave blank
    dom.dependsOn.value = '';
  }
  
  // Toggle recurrence fields visibility
  toggleRecurrenceFields(dom, task.isRecurring ?? false);
  
  setFormMode(dom, 'edit');
  
  // scroll to top after editing
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Render the task list.
 * @param dom - DOM elements object
 * @param tasks - Array of tasks to render
 * @param categories - Array of categories (optional)
 */
export function renderTaskList(dom: DomElements, tasks: Task[], categories: Category[] = []): void {
  // Update count
  if (dom.countPill) dom.countPill.textContent = String(tasks.length);
  if (!dom.list) return;

  // Empty state
  if (tasks.length === 0) {
    dom.list.innerHTML = '<div class="muted">No tasks match your filters.</div>';
    return;
  }

  // Create category map for quick lookup
  const categoryMap = new Map(categories.map(c => [c.id, c]));

  // Render tasks
  dom.list.innerHTML = tasks
    .map((task) => {
      // Tags - just the badge spans without wrapper (outer .badges provides the container)
      const tags = task.tags.length
        ? task.tags
            .map((tag) => `<span class="badge">#${escapeHtml(tag)}</span>`)
            .join('')
        : '';

      // Due date info
      const dueInDays = daysUntilDue(task.dueDate);
      const dueInLabel = formatDueInLabel(dueInDays);
      const dueIn = dueInLabel
        ? `<div class="dueIn ${dueInDays != null && dueInDays < 0 ? 'isOverdue' : ''}">${escapeHtml(dueInLabel)}</div>`
        : '';

      // Due date display
      const due = task.dueDate ? `<div><strong>Due:</strong> ${escapeHtml(task.dueDate)}</div>` : '';
      
      // Description display
      const desc = task.description
        ? `<div><strong>Description:</strong> ${escapeHtml(task.description)}</div>`
        : '';

      // Category display - handle both predefined and custom categories
      let category = '';
      if (task.categoryId) {
        if (categoryMap.has(task.categoryId)) {
          // Predefined category
          const cat = categoryMap.get(task.categoryId)!;
          category = `<span class="badge" style="background-color: ${cat.color}20; border-color: ${cat.color}">${escapeHtml(cat.name)}</span>`;
        } else {
          // Custom category (not in predefined list) - display with default styling
          category = `<span class="badge">${escapeHtml(task.categoryId)}</span>`;
        }
      }

      // Recurring indicator
      const recurring = task.isRecurring
        ? `<span class="badge">🔄 Recurring</span>`
        : '';

      // Dependencies
      let dependenciesHtml = '';
      if (task.dependsOn && task.dependsOn.length > 0) {
        const hasUnmet = hasUnmetDependencies(task, tasks);
        dependenciesHtml = `<div class="dependsOn ${hasUnmet ? 'isBlocked' : ''}">
          <strong>Depends on:</strong> ${task.dependsOn.map(id => {
            const dep = tasks.find(t => t.id === id);
            return dep ? escapeHtml(dep.title) : id;
          }).join(', ')}
        </div>`;
      }

      // Task actions - completed button toggles between done and todo
      const isCompleted = task.status === 'done';
      const completeButtonText = isCompleted ? 'Undo' : 'Completed';
      const completeAction = isCompleted ? 'uncomplete' : 'complete';
      
      return `
        <article class="task ${isCompleted ? 'isDone' : ''}" data-id="${escapeHtml(task.id)}">
          <div class="taskTop">
            <div>
              <p class="taskTitle">${escapeHtml(task.title)}</p>
              <div class="badges">
                <span class="badge ${badgeClassForStatus(task.status)}">${escapeHtml(task.status)}</span>
                <span class="badge ${badgeClassForPriority(task.priority)}">${escapeHtml(task.priority)}</span>
                ${category}
                ${recurring}
                ${tags}
              </div>
            </div>
            <div class="taskActions">
              <button type="button" data-action="${completeAction}">${completeButtonText}</button>
              <button type="button" data-action="edit">Edit</button>
              <button type="button" class="secondary" data-action="delete">Delete</button>
            </div>
          </div>
          <div class="taskMeta">
            ${desc}
            ${due}
            ${dueIn}
            ${dependenciesHtml}
          </div>
        </article>
      `;
    })
    .join('');
}

/**
 * Populate category select options. FOR DROPDOWN
 * @param dom - DOM elements object
 * @param categories - Array of categories
 * @param selectedId - Optional selected category ID
 */
export function populateCategorySelect(
  _dom: DomElements, 
  _categories: Category[], 
  _selectedId?: string
): void {
  // Category is now a text input, no population needed
}

/**
 * Populate filter category select. CATEGORY DROPDOWN with available categories
 * @param dom - DOM elements object
 * @param categories - Array of categories
 */
export function populateFilterCategorySelect(dom: DomElements, categories: Category[]): void {
  if (!dom.filterCategory) return;
  
  // Clear existing options except first two (All and Uncategorized)
  while (dom.filterCategory.options.length > 2) {
    dom.filterCategory.remove(2);
  }
  
  // Add category options
  for (const cat of categories) {
    const option = document.createElement('option'); //create new option element
    option.value = cat.id;
    //style the option visually
    option.textContent = cat.name;
    option.style.color = cat.color;
    //insert the new option into the select
    dom.filterCategory.appendChild(option);
  }
}

/**
 * Populate depends-on select with available tasks.
 * @param dom - DOM elements object
 * @param tasks - Array of tasks (excluding current task if editing)
 * @param currentTaskId - Current task ID (if editing)
 */
export function populateDependsOnSelect(
  _dom: DomElements, 
  _tasks: Task[], 
  _currentTaskId?: string
): void {
  // dependsOn is now a text input, no population needed
}

/**
 * Update statistics display (dashboard).
 * @param dom - DOM elements object
 * @param stats - Task statistics
 * @param categories - Array of categories
 */
export function renderStatistics(
  dom: DomElements, 
  stats: TaskStatistics, 
  categories: Category[] = []
): void {
  if (!dom.statsSection) return;
  
  // Show stats section
  dom.statsSection.hidden = false;
  
  // Update counts
  if (dom.statsTotal) dom.statsTotal.textContent = String(stats.total);
  if (dom.statsCompleted) dom.statsCompleted.textContent = String(stats.completed);
  if (dom.statsOverdue) dom.statsOverdue.textContent = String(stats.overdue);
  
  // Update priority stats
  if (dom.statsByPriority) {
    dom.statsByPriority.innerHTML = `
      <li>High: ${stats.byPriority.high}</li>
      <li>Medium: ${stats.byPriority.medium}</li>
      <li>Low: ${stats.byPriority.low}</li>
    `;
  }
  
  // Update category stats
  if (dom.statsByCategory) {
    const categoryMap = new Map(categories.map(c => [c.id, c]));
    dom.statsByCategory.innerHTML = Object.entries(stats.byCategory)
      .map(([id, count]) => {
        const cat = categoryMap.get(id);
        const name = cat?.name || id;
        return `<li>${escapeHtml(name)}: ${count}</li>`;
      })
      .join('') || '<li>No categories</li>';
  }
}

/**
 * Get current sort options from UI.
 * @param dom - DOM elements object
 * @returns Sort options
 */
export function getSortOptions(dom: DomElements): { field: SortField; direction: SortDirection } {
  return {
    field: (dom.sortField?.value as SortField) || 'dueDate',
    direction: (dom.sortDirection?.value as SortDirection) || 'asc'
  };
}

/**
 * Get current filter options from UI.
 * @param dom - DOM elements object
 * @returns Filter options
 */
export function getFilterOptions(dom: DomElements): {
  search: string;
  status: string;
  priority: string;
  categoryId: string;
} {
  return {
    search: dom.search?.value ?? '',
    status: dom.filterStatus?.value ?? '',
    priority: dom.filterPriority?.value ?? '',
    categoryId: dom.filterCategory?.value ?? ''
  };
}
