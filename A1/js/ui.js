/*
  ui.js
  Purpose: DOM references, message rendering, and task form helpers.
*/

'use strict'; // eliminates js silent errors by changing them to throw errors

// describes the shape of the task object
/** @typedef {{id:string,title:string,description:string,status:string,priority:string,dueDate:string|null,tags:string[]}} Task */

export function getDom() {
  const el = {
    message: /** @type {HTMLDivElement|null} */ (document.getElementById('message')),
    form: /** @type {HTMLFormElement|null} */ (document.getElementById('taskForm')),
    taskId: /** @type {HTMLInputElement|null} */ (document.getElementById('taskId')),
    title: /** @type {HTMLInputElement|null} */ (document.getElementById('title')),
    description: /** @type {HTMLTextAreaElement|null} */ (document.getElementById('description')),
    status: /** @type {HTMLSelectElement|null} */ (document.getElementById('status')),
    priority: /** @type {HTMLSelectElement|null} */ (document.getElementById('priority')),
    dueDate: /** @type {HTMLInputElement|null} */ (document.getElementById('dueDate')),
    tags: /** @type {HTMLInputElement|null} */ (document.getElementById('tags')),
    saveBtn: /** @type {HTMLButtonElement|null} */ (document.getElementById('saveBtn')),
    resetBtn: /** @type {HTMLButtonElement|null} */ (document.getElementById('resetBtn')),
    list: /** @type {HTMLDivElement|null} */ (document.getElementById('taskList')),
    countPill: /** @type {HTMLDivElement|null} */ (document.getElementById('countPill')),
    search: /** @type {HTMLInputElement|null} */ (document.getElementById('search')),
    filterStatus: /** @type {HTMLSelectElement|null} */ (document.getElementById('filterStatus')),
    filterPriority: /** @type {HTMLSelectElement|null} */ (document.getElementById('filterPriority')),
    clearFiltersBtn: /** @type {HTMLButtonElement|null} */ (document.getElementById('clearFiltersBtn')),

    // Calendar
    dueDateBtn: /** @type {HTMLButtonElement|null} */ (document.getElementById('dueDateBtn')),
    calendarPopover: /** @type {HTMLDivElement|null} */ (document.getElementById('calendarPopover')),
    calPrev: /** @type {HTMLButtonElement|null} */ (document.getElementById('calPrev')),
    calNext: /** @type {HTMLButtonElement|null} */ (document.getElementById('calNext')),
    calTitle: /** @type {HTMLDivElement|null} */ (document.getElementById('calTitle')),
    calGrid: /** @type {HTMLDivElement|null} */ (document.getElementById('calGrid')),
    calToday: /** @type {HTMLButtonElement|null} */ (document.getElementById('calToday')),
    calClear: /** @type {HTMLButtonElement|null} */ (document.getElementById('calClear')),
    dueDatePicker: /** @type {HTMLDivElement|null} */ (document.getElementById('dueDatePicker')),
  };

  return el;
}

/** @param {'error'|'success'|''} type @param {string} text @param {{message: HTMLElement|null}} dom */
export function renderMessage(type, text, dom) {
  if (!dom.message) return; // if element is missing return
  dom.message.hidden = false;
  dom.message.classList.remove('error', 'success'); // clear previous styling
  if (type) dom.message.classList.add(type); // add class if provided
  dom.message.textContent = text; // set message text
}

/** @param {{message: HTMLElement|null}} dom */
export function clearMessage(dom) {
  if (!dom.message) return;
  dom.message.hidden = true;
  dom.message.textContent = '';
  dom.message.classList.remove('error', 'success');
}

// toggle button label for add-update
/** @param {{saveBtn: HTMLButtonElement|null}} dom @param {'create'|'edit'} mode */
export function setFormMode(dom, mode) {
  if (!dom.saveBtn) return;
  dom.saveBtn.textContent = mode === 'edit' ? 'Update task' : 'Add task'; // set button text update/add depending on mode
}

/**
 * Read raw task-like values from the form.
 * @param {ReturnType<typeof getDom>} dom
 */
// TASK OBJECT
export function readTaskForm(dom) {
  return {
    id: dom.taskId?.value ?? '',
    title: dom.title?.value ?? '',
    description: dom.description?.value ?? '',
    status: dom.status?.value ?? '',
    priority: dom.priority?.value ?? '',
    dueDate: dom.dueDate?.value ?? '',
    tags: dom.tags?.value ?? '',
  };
}

/** @param {ReturnType<typeof getDom>} dom */
// clear all fields
export function resetTaskForm(dom) {
  if (dom.taskId) dom.taskId.value = '';
  if (dom.title) dom.title.value = '';
  if (dom.description) dom.description.value = '';
  if (dom.status) dom.status.value = '';
  if (dom.priority) dom.priority.value = '';
  if (dom.dueDate) dom.dueDate.value = '';
  if (dom.tags) dom.tags.value = '';
  setFormMode(dom, 'create'); // switch saving button back to 'add task'
}

/** @param {ReturnType<typeof getDom>} dom @param {Task} task */
// fills form with an existing task (for edit)
export function fillTaskForm(dom, task) {
  if (dom.taskId) dom.taskId.value = task.id;
  if (dom.title) dom.title.value = task.title;
  if (dom.description) dom.description.value = task.description;
  if (dom.status) dom.status.value = task.status;
  if (dom.priority) dom.priority.value = task.priority;
  if (dom.dueDate) dom.dueDate.value = task.dueDate ?? '';
  if (dom.tags) dom.tags.value = task.tags.join(', ');
  setFormMode(dom, 'edit');

  window.scrollTo({ top: 0, behavior: 'smooth' }); // scroll back to beginning of page
}

// Prevent html injection
export function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

// maps status to a css class, change text colors
export function badgeClassForStatus(status) {
  if (status === 'done') return 'ok';
  if (status === 'in-progress') return 'warn';
  return '';
}

// maps priority to css class, change text color
export function badgeClassForPriority(priority) {
  if (priority === 'high') return 'danger';
  if (priority === 'medium') return 'warn';
  return '';
}

/**
 * Render the task list and count pill.
 * @param {ReturnType<typeof getDom>} dom
 * @param {Task[]} tasks
 */
export function renderTaskList(dom, tasks) {
  // count tasks for display
  if (dom.countPill) dom.countPill.textContent = String(tasks.length);
  if (!dom.list) return;

  // no tasks match filters
  if (tasks.length === 0) {
    dom.list.innerHTML = `<div class="muted">No tasks match your filters.</div>`;
    return;
  }

  // [optional properties]
  // if tags are added then render them to seperate little boxes
  dom.list.innerHTML = tasks
    .map((t) => {
      const tags = t.tags.length
        ? `<div class="badges">${t.tags
            .map((tag) => `<span class="badge">#${escapeHtml(tag)}</span>`)
            .join('')}</div>`
        : '';

      // render due date
      const due = t.dueDate ? `<div><strong>Due:</strong> ${escapeHtml(t.dueDate)}</div>` : '';
      //render description
      const desc = t.description
        ? `<div><strong>Description:</strong> ${escapeHtml(t.description)}</div>`
        : '';

      // show the task
      return `
          <article class="task" data-id="${escapeHtml(t.id)}">
            <div class="taskTop">
              <div>
                <p class="taskTitle">${escapeHtml(t.title)}</p>
                <div class="badges">
                  <span class="badge ${badgeClassForStatus(t.status)}">${escapeHtml(t.status)}</span>
                  <span class="badge ${badgeClassForPriority(t.priority)}">${escapeHtml(t.priority)}</span>
                </div>
                ${tags}
              </div>
              <div class="taskActions">
                <button type="button" data-action="edit">Edit</button>
                <button type="button" class="secondary" data-action="delete">Delete</button>
              </div>
            </div>
            <div class="taskMeta">
              ${desc}
              ${due}
            </div>
          </article>
        `;
    })
    .join('');
}
