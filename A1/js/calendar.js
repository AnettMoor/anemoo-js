/*
  calendar.js
  Purpose: Calendar popover rendering and interactions for choosing a due date.
*/

'use strict';

// day of the week abbrevations for calendar header
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** @param {unknown} value */
function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/** @param {Date} d */
function formatDateDDMMYYYY(d) {
  const day = String(d.getDate()).padStart(2, '0');
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const y = d.getFullYear();
  return `${day}-${m}-${y}`;
}

// returns the first day of the given month
function startOfMonth(d) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

// previous/next month buttons of the calendar
function addMonths(d, delta) {
  return new Date(d.getFullYear(), d.getMonth() + delta, 1);
}

// Monday-based index: Mon=0 ... Sun=6
function mondayIndex(date) {
  const js = date.getDay(); // Sun=0..Sat=6
  return (js + 6) % 7;
}

// comapres if two dates have the same year, month, day
function sameYMD(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

// nt may 2026
function monthTitle(d) {
  return d.toLocaleString(undefined, { month: 'long', year: 'numeric' });
}

// parses dd-mm-yyyy string to Date object with validation
function parseDDMMYYYY(s) {
  if (!isNonEmptyString(s)) return null;
  const m = /^\s*(\d{2})-(\d{2})-(\d{4})\s*$/.exec(s);
  if (!m) return null;
  const d = Number(m[1]);
  const mo = Number(m[2]);
  const y = Number(m[3]);
  if (!Number.isFinite(y) || !Number.isFinite(mo) || !Number.isFinite(d)) return null;
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return dt;
}

/**
 * @param {HTMLInputElement} dueDateInput
 * @returns {Date|null}
 */
// reads date from input field, tries dd-mm-yyyy then iso format
function getSelectedDateFromInput(dueDateInput) {
  const raw = (dueDateInput.value || '').trim();
  const dmy = parseDDMMYYYY(raw);
  if (dmy) return dmy;

  // Back-compat: if user typed ISO, try parse and use local date portion
  const ms = Date.parse(raw);
  if (!Number.isNaN(ms)) {
    const d = new Date(ms);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  return null;
}

/**
 * Render calendar grid.
 * @param {{
 *  calTitle: HTMLElement,
 *  calGrid: HTMLElement,
 *  viewDate: Date,
 *  selectedDate: Date|null
 * }} params
 */
export function renderCalendar({ calTitle, calGrid, viewDate, selectedDate }) {
  const viewStart = startOfMonth(viewDate);
  calTitle.textContent = monthTitle(viewStart);

  const today = new Date();
  const todayYMD = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const firstDow = mondayIndex(viewStart);
  const gridStart = new Date(viewStart);
  gridStart.setDate(viewStart.getDate() - firstDow);

  const cells = [];

  // DOW header
  for (const name of DOW) {
    cells.push(`<div class="calDow">${name}</div>`);
  }

  // 6 weeks * 7 days
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);

    const isOutside = d.getMonth() !== viewStart.getMonth();
    const isToday = sameYMD(d, todayYMD);
    const isSelected = selectedDate ? sameYMD(d, selectedDate) : false;

    const cls = ['calDay'];
    if (isOutside) cls.push('isOutside');
    if (isToday) cls.push('isToday');
    if (isSelected) cls.push('isSelected');

    const dmy = formatDateDDMMYYYY(d);
    cells.push(
      `<div class="${cls.join(' ')}" role="button" tabindex="0" data-date="${dmy}" aria-label="${dmy}">${d.getDate()}</div>`,
    );
  }

  calGrid.innerHTML = cells.join('');
}

/**
 * Wire up calendar popover behavior.
 * @param {{
 *  dueDateInput: HTMLInputElement,
 *  dueDateBtn: HTMLButtonElement,
 *  calendarPopover: HTMLElement,
 *  calPrev: HTMLButtonElement,
 *  calNext: HTMLButtonElement,
 *  calTitle: HTMLElement,
 *  calGrid: HTMLElement,
 *  calToday: HTMLButtonElement,
 *  calClear: HTMLButtonElement,
 *  dueDatePicker: HTMLElement,
 *  onChange?: (ymd: string) => void
 * }} dom
 */
export function initCalendar(dom) {
  let viewDate = new Date();

  /**
   * Hide the popover in a way that survives CSS overrides and different show/hide strategies.
   * (Some environments may toggle via classes/aria instead of relying solely on [hidden].)
   */
  function forceHidePopover() {
    // Hide the configured popover
    dom.calendarPopover.hidden = true;
    dom.calendarPopover.classList.remove('open', 'active', 'show', 'isOpen', 'is-open');
    dom.calendarPopover.setAttribute('aria-hidden', 'true');

    // Keep trigger state in sync for accessibility and any CSS selectors
    dom.dueDateBtn.setAttribute('aria-expanded', 'false');

    // Defensive: if there are multiple popovers in DOM (duplicate IDs in templates), hide all.
    // This prevents “wrong element hidden” bugs.
    const all = document.querySelectorAll('#calendarPopover, .calendarPopover');
    for (const el of all) {
      if (!(el instanceof HTMLElement)) continue;
      el.hidden = true;
      el.classList.remove('open', 'active', 'show', 'isOpen', 'is-open');
      el.setAttribute('aria-hidden', 'true');
    }
  }

  function syncViewToInput() {
    const selected = getSelectedDateFromInput(dom.dueDateInput);
    if (selected) viewDate = new Date(selected.getFullYear(), selected.getMonth(), 1);
    else {
      const now = new Date();
      viewDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }
  }

  function open() {
    dom.calendarPopover.hidden = false;
    dom.calendarPopover.classList.add('open');
    dom.calendarPopover.setAttribute('aria-hidden', 'false');
    dom.dueDateBtn.setAttribute('aria-expanded', 'true');

    const selected = getSelectedDateFromInput(dom.dueDateInput);
    renderCalendar({ calTitle: dom.calTitle, calGrid: dom.calGrid, viewDate, selectedDate: selected });
  }

  function close() {
    forceHidePopover();
  }

  function toggle() {
    if (dom.calendarPopover.hidden) open();
    else close();
  }

  function setDueDate(ymd) {
    dom.dueDateInput.value = ymd;
    dom.onChange?.(ymd);

    // Close immediately and also on next frame to beat any focus/input handlers that might re-open.
    close();
    requestAnimationFrame(() => close());
  }

  function onGridClick(e) {
    // get dom element that was clicked
    const target = /** @type {HTMLElement|null} */ (e.target);
    if (!target) return;
    // find the nearest ancestor (or the element itself) that has a data-date attribute
    const cell = target.closest('[data-date]');
    // handle clicks on empty areas of the calendar
    if (!cell) return; // if clicked element is not inside a cell data-date = exit early
    // extract the date value from data-date attribute
    const ymd = cell.getAttribute('data-date');
    if (!ymd) return; // if attribute exists but is empty, exit early
    setDueDate(ymd); //update the tasks due date
  }

  function onGridKeydown(e) {
    const target = /** @type {HTMLElement|null} */ (e.target);
    if (!target) return;
    const cell = target.closest('[data-date]');
    if (!cell) return;

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const ymd = cell.getAttribute('data-date');
      if (ymd) setDueDate(ymd);
    }
  }

  // close calendar if click is outside of the calendar
  function onDocumentPointerDown(e) {
    if (dom.calendarPopover.hidden) return; // if calendar is already hidden, do nothing
    // extract the DOM element that triggered the pointer event
    const t = /** @type {Node|null} */ (e.target);
    if (!t) return; // if there is no target element, exit early
    if (!dom.dueDatePicker.contains(t)) close(); // if click is NOT inside calendar area, close it
  }

  function onDueDateFocus() {
    syncViewToInput();
    open();
  }

  function onDueDateInput() {
    const selected = getSelectedDateFromInput(dom.dueDateInput);
    if (selected) {
      viewDate = new Date(selected.getFullYear(), selected.getMonth(), 1);
      if (!dom.calendarPopover.hidden) {
        renderCalendar({ calTitle: dom.calTitle, calGrid: dom.calGrid, viewDate, selectedDate: selected });
      }
    }
  }

  syncViewToInput();

  // when user clicks calendar icon button - syncs calendar view to match input
  // opens/closes calendar popover
  dom.dueDateBtn.addEventListener('click', () => {
    syncViewToInput();
    toggle();
  });

  // when user clicks into date input field => open calendar popover
  dom.dueDateInput.addEventListener('focus', onDueDateFocus);
  // when user types in date field => updates calendar view if valid date typed
  dom.dueDateInput.addEventListener('input', onDueDateInput);

  // when user clicks <  => go to previous month
  dom.calPrev.addEventListener('click', () => {
    viewDate = addMonths(viewDate, -1);
    const selected = getSelectedDateFromInput(dom.dueDateInput);
    renderCalendar({ calTitle: dom.calTitle, calGrid: dom.calGrid, viewDate, selectedDate: selected });
  });

  // when user clicks >  => go to next month
  dom.calNext.addEventListener('click', () => {
    viewDate = addMonths(viewDate, 1);
    const selected = getSelectedDateFromInput(dom.dueDateInput);
    renderCalendar({ calTitle: dom.calTitle, calGrid: dom.calGrid, viewDate, selectedDate: selected });
  });

  // when user click today button => select todays date, set it in input field, close calendar
  dom.calToday.addEventListener('click', () => {
    const now = new Date();
    setDueDate(formatDateDDMMYYYY(now));
  });

  // when user clicks clear button => clear the input field, close calendar
  dom.calClear.addEventListener('click', () => {
    dom.dueDateInput.value = '';
    dom.onChange?.(''); // when user selects a new date or clears the date, tell the rest of the app that the date changed
    close();
  });

  // when user clicks a day in the calendar => select the date, update input field, close calendar
  dom.calGrid.addEventListener('click', onGridClick);
  // when user navigates calendar with keyboard, enter or space selects the focused day
  dom.calGrid.addEventListener('keydown', onGridKeydown);

  // when user clicks anywhere outside the calendar => close calendar popover
  document.addEventListener('pointerdown', onDocumentPointerDown);
  // when user presses escape key => close calendar
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  // Initial render (kept hidden until opened)
  const selected = getSelectedDateFromInput(dom.dueDateInput);
  renderCalendar({ calTitle: dom.calTitle, calGrid: dom.calGrid, viewDate, selectedDate: selected });

  // return api object with 3 functions that other code can use to control the calendar
  // these functions let external code control the calendar without access to its internal variables
  // used to init calendar
  return {
    syncViewToInput, // sync calendar view to match the date in the input field
    open, // opens the calendar popover
    close, // closes the calendar popover
  };
}
