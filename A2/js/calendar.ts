/*
  calendar.ts
  Purpose: Calendar popover rendering and interactions for choosing a due date with TypeScript types.
*/

import type { CalendarApi } from './types.js';

// interface specific to the calendar module
interface CalendarDomElements {
  dueDateInput: HTMLInputElement;
  dueDateBtn: HTMLButtonElement;
  calendarPopover: HTMLDivElement;
  calPrev: HTMLButtonElement;
  calNext: HTMLButtonElement;
  calTitle: HTMLDivElement;
  calGrid: HTMLDivElement;
  calToday: HTMLButtonElement;
  calClear: HTMLButtonElement;
  dueDatePicker: HTMLDivElement;
  onChange?: (ymd: string) => void;
}

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Check if a value is a non-empty string.
 */
function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Format a Date to DD-MM-YYYY string.
 */
function formatDateDDMMYYYY(d: Date): string {
  const day = String(d.getDate()).padStart(2, '0');
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const y = d.getFullYear();
  return `${day}-${m}-${y}`;
}

/**
 * Get start of month.
 */
function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

/**
 * Add months to a date.
 */
function addMonths(d: Date, delta: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + delta, 1);
}

/**
 * Convert JS day index to Monday-based index.
 * Monday=0 ... Sunday=6
 */
function mondayIndex(date: Date): number {
  const js = date.getDay(); // Sun=0..Sat=6
  return (js + 6) % 7;
}

/**
 * Check if two dates have the same year, month, and day.
 */
function sameYMD(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/**
 * Get month title string.
 */
function monthTitle(d: Date): string {
  return d.toLocaleString(undefined, { month: 'long', year: 'numeric' });
}

/**
 * Parse DD-MM-YYYY string to Date.
 */
function parseDDMMYYYY(s: string): Date | null {
  if (!isNonEmptyString(s)) return null;
  
  const match = /^\s*(\d{2})-(\d{2})-(\d{4})\s*$/.exec(s);
  if (!match) return null;
  
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  
  //isFinite converts its argument to a number and returns true if it's a regular number, not NaN/Infinity/-Infinity
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return null;
  
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  
  return date;
}

/**
 * Get selected date from input field.
 */
function getSelectedDateFromInput(dueDateInput: HTMLInputElement): Date | null {
  const raw = (dueDateInput.value || '').trim();
  const dmy = parseDDMMYYYY(raw);
  if (dmy) return dmy;

  // Back-compat: try parsing ISO format
  const ms = Date.parse(raw);
  if (!Number.isNaN(ms)) { //isNAN converts its argument to a number and then tests it for being NaN
    const d = new Date(ms);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  return null;
}

/**
 * Render calendar grid.
 */
function renderCalendar(params: {
  calTitle: HTMLElement;
  calGrid: HTMLElement;
  viewDate: Date;
  selectedDate: Date | null;
}): void {
  const { calTitle, calGrid, viewDate, selectedDate } = params;
  
  const viewStart = startOfMonth(viewDate);
  calTitle.textContent = monthTitle(viewStart);

  const today = new Date();
  const todayYMD = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const firstDow = mondayIndex(viewStart);
  const gridStart = new Date(viewStart);
  gridStart.setDate(viewStart.getDate() - firstDow);

  const cells: string[] = [];

  // Day of week headers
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
 * Initialize calendar functionality.
 */
export function initCalendar(dom: CalendarDomElements): CalendarApi {
  let viewDate = new Date();

  /**
   * Hide the popover.
   */
  function forceHidePopover(): void {
    dom.calendarPopover.hidden = true;
    dom.calendarPopover.classList.remove('open', 'active', 'show', 'isOpen', 'is-open');
    dom.calendarPopover.setAttribute('aria-hidden', 'true');
    dom.dueDateBtn.setAttribute('aria-expanded', 'false');

    // Hide all calendar popovers
    const all = document.querySelectorAll('#calendarPopover, .calendarPopover');
    for (const el of all) {
      if (!(el instanceof HTMLElement)) continue;
      el.hidden = true;
      el.classList.remove('open', 'active', 'show', 'isOpen', 'is-open');
      el.setAttribute('aria-hidden', 'true');
    }
  }

  /**
   * Sync view date to input value.
   */
  function syncViewToInput(): void {
    const selected = getSelectedDateFromInput(dom.dueDateInput);
    if (selected) {
      viewDate = new Date(selected.getFullYear(), selected.getMonth(), 1);
    } else {
      const now = new Date();
      viewDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }
  }

  /**
   * Open the calendar popover.
   */
  function open(): void {
    dom.calendarPopover.hidden = false;
    dom.calendarPopover.classList.add('open');
    dom.calendarPopover.setAttribute('aria-hidden', 'false');
    dom.dueDateBtn.setAttribute('aria-expanded', 'true');

    const selected = getSelectedDateFromInput(dom.dueDateInput);
    renderCalendar({ 
      calTitle: dom.calTitle, 
      calGrid: dom.calGrid, 
      viewDate, 
      selectedDate: selected 
    });
  }

  /**
   * Close the calendar popover.
   */
  function close(): void {
    forceHidePopover();
  }

  /**
   * Toggle calendar visibility.
   */
  function toggle(): void {
    if (dom.calendarPopover.hidden) open();
    else close();
  }

  /**
   * Set due date value.
   */
  function setDueDate(ymd: string): void {
    dom.dueDateInput.value = ymd;
    dom.onChange?.(ymd);
    close();
    requestAnimationFrame(() => close());
  }

  /**
   * Handle grid click.
   */
  function onGridClick(e: Event): void {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    
    const cell = target.closest('[data-date]');
    if (!cell) return;
    
    const ymd = cell.getAttribute('data-date');
    if (!ymd) return;
    
    setDueDate(ymd);
  }

  /**
   * Handle grid keyboard navigation.
   */
  function onGridKeydown(e: KeyboardEvent): void {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    
    const cell = target.closest('[data-date]');
    if (!cell) return;

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const ymd = cell.getAttribute('data-date');
      if (ymd) setDueDate(ymd);
    }
  }

  /**
   * Handle document pointer down (click outside).
   */
  function onDocumentPointerDown(e: PointerEvent): void {
    if (dom.calendarPopover.hidden) return;
    
    const target = e.target as Node | null; // see if click was on a target or outside
    if (!target) return;
    
    if (!dom.dueDatePicker.contains(target)) close();
  }

  /**
   * Handle due date focus.
   */
  function onDueDateFocus(): void {
    syncViewToInput(); //read the current value from the input field and update the calendar view
    open(); //reveal the calendar popover and render the calendar grid
  }

  /**
   * Handle due date input change.
   */
  function onDueDateInput(): void {
    const selected = getSelectedDateFromInput(dom.dueDateInput);
    if (selected) {
      viewDate = new Date(selected.getFullYear(), selected.getMonth(), 1);
      if (!dom.calendarPopover.hidden) {
        renderCalendar({ 
          calTitle: dom.calTitle, 
          calGrid: dom.calGrid, 
          viewDate, 
          selectedDate: selected 
        });
      }
    }
  }

  // Initial sync
  syncViewToInput();

  // Event listeners
  dom.dueDateBtn.addEventListener('click', () => {
    syncViewToInput();
    toggle();
  });

  dom.dueDateInput.addEventListener('focus', onDueDateFocus); //focus=event type
  dom.dueDateInput.addEventListener('input', onDueDateInput);

  dom.calPrev.addEventListener('click', () => {
    viewDate = addMonths(viewDate, -1);
    const selected = getSelectedDateFromInput(dom.dueDateInput);
    renderCalendar({ 
      calTitle: dom.calTitle, 
      calGrid: dom.calGrid, 
      viewDate, 
      selectedDate: selected 
    });
  });

  dom.calNext.addEventListener('click', () => {
    viewDate = addMonths(viewDate, 1);
    const selected = getSelectedDateFromInput(dom.dueDateInput);
    renderCalendar({ 
      calTitle: dom.calTitle, 
      calGrid: dom.calGrid, 
      viewDate, 
      selectedDate: selected 
    });
  });

  dom.calToday.addEventListener('click', () => {
    const now = new Date();
    setDueDate(formatDateDDMMYYYY(now));
  });

  dom.calClear.addEventListener('click', () => {
    dom.dueDateInput.value = '';
    dom.onChange?.('');
    close();
  });

  dom.calGrid.addEventListener('click', onGridClick);
  dom.calGrid.addEventListener('keydown', onGridKeydown);

  document.addEventListener('pointerdown', onDocumentPointerDown);
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape') close(); //close calendar when escape is pressed
  });

  // Initial render
  const selected = getSelectedDateFromInput(dom.dueDateInput);
  renderCalendar({ 
    calTitle: dom.calTitle, 
    calGrid: dom.calGrid, 
    viewDate, 
    selectedDate: selected 
  });

  return {
    syncViewToInput,
    open,
    close
  };
}
