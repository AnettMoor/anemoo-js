/*
  main.ts
  Purpose: App entry point with TypeScript types - wires DOM, calendar, and task manager.
*/

import { initCalendar } from './calendar.js';
import { getDom } from './ui.js';
import { createTaskManager } from './taskManager.js';
import type { CalendarApi } from './types.js';

const dom = getDom();

// Initialize calendar if all required elements exist
let calendarApi: CalendarApi | null = null;

const calendarElements = [
  dom.dueDate,
  dom.dueDateBtn,
  dom.calendarPopover,
  dom.calPrev,
  dom.calNext,
  dom.calTitle,
  dom.calGrid,
  dom.calToday,
  dom.calClear,
  dom.dueDatePicker
];

// wire dowm if everything exists
if (calendarElements.every(el => el !== null)) {
  calendarApi = initCalendar({
    dueDateInput: dom.dueDate!,
    dueDateBtn: dom.dueDateBtn!,
    calendarPopover: dom.calendarPopover!,
    calPrev: dom.calPrev!,
    calNext: dom.calNext!,
    calTitle: dom.calTitle!,
    calGrid: dom.calGrid!,
    calToday: dom.calToday!,
    calClear: dom.calClear!,
    dueDatePicker: dom.dueDatePicker!
  });
}

// Create and initialize the task manager
const manager = createTaskManager({ 
  dom, 
  calendar: calendarApi ?? undefined 
});
manager.init();
