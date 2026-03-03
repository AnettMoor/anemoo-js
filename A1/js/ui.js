/*
  ui.js
  Purpose: DOM references, message rendering, and task form helpers.
*/

'use strict'; // eliminates js silent errors by changing them to throw errors
// Helps to avoid bugs caused by typos or forgotten let, const, or var.

// describes the shape of the task object
/** @typedef {{id:string,title:string,description:string,status:string,priority:string,dueDate:string|null,tags:string[]}} Task */

/**
 * Parse a DD-MM-YYYY string into a local Date object at midnight.
 * @param {string|null|undefined} s
 * @returns {Date|null}
 */
// converts format for display
function parseDDMMYYYYToLocalDate(s) {
  if (typeof s !== 'string') return null;
  const m = /^\s*(\d{2})-(\d{2})-(\d{4})\s*$/.exec(s); // converts DD-MM-YYYY into js Date object
  if (!m) return null;
  const dd = Number(m[1]);
  const mm = Number(m[2]);
  const yyyy = Number(m[3]);
  const d = new Date(yyyy, mm - 1, dd); // the date object (js dates start at 0, jan=0)
  // month correctness check, js allows impossible dates. new Date(2024, 1, 30)	
  // Feb 30 doesn't exist → becomes March 1, 2024 = false, if invalid return null
  if (d.getFullYear() !== yyyy || d.getMonth() !== mm - 1 || d.getDate() !== dd) return null;
  return d;
}

/**
 * Days remaining until due date.
 * - Returns null if no due date.
 * - Returns 0 if due today.
 * - Returns negative if overdue.
 * @param {string|null|undefined} dueDate
 * @param {Date} [now]
 * @returns {number|null}
 */
// export = makes fn available to other files in the project
export function daysUntilDue(dueDate, now = new Date()) {
  const due = parseDDMMYYYYToLocalDate(dueDate); // convert string into date object
  if (!due) return null; // if parsin failed return null, invalid input

  // Compare by local date (midnight) to avoid time-of-day and DST issues.
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msPerDay = 24 * 60 * 60 * 1000; // milliseconds in one day
  return Math.round((due.getTime() - today.getTime()) / msPerDay); // calculate the time diff (days)
}

/**
 * @param {number|null} days
 * @returns {string}
 */
export function formatDueInLabel(days) {
  if (days == null) return '';
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due in 1 day';
  if (days > 1) return `Due in ${days} days`;
  if (days === -1) return 'Overdue by 1 day';
  return `Overdue by ${Math.abs(days)} days`;
}

// retrieves references to all form and ui elements (inputs, buttons, list containers, calendar elements)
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

// displays error/success messages
/** @param {'error'|'success'|''} type @param {string} text @param {{message: HTMLElement|null}} dom */
export function renderMessage(type, text, dom) {
  if (!dom.message) return; // if element is missing return
  dom.message.hidden = false;
  dom.message.classList.remove('error', 'success'); // clear previous styling
  if (type) dom.message.classList.add(type); // add class if provided
  dom.message.textContent = text; // set message text
}

// hides and clears error messages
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
// CREATE THE TASK OBJECT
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

      const dueInDays = daysUntilDue(t.dueDate);
      const dueInLabel = formatDueInLabel(dueInDays);
      const dueIn = dueInLabel
        ? `<div class="dueIn ${dueInDays != null && dueInDays < 0 ? 'isOverdue' : ''}">${escapeHtml(dueInLabel)}</div>`
        : '';

      // render due date
      const due = t.dueDate ? `<div><strong>Due:</strong> ${escapeHtml(t.dueDate)}</div>` : '';
      //render description
      const desc = t.description
        ? `<div><strong>Description:</strong> ${escapeHtml(t.description)}</div>`
        : '';

      // show/display the task (convert each task object into an html)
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
              ${dueIn}
            </div>
          </article>
        `;
    })
    .join('');
}
