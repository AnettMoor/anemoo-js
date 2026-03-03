/*
  main.js
  Purpose: App entry point; wires DOM, calendar, and task manager.
  the starting point where everything connects
*/

'use strict';

import { initCalendar } from './calendar.js';
import { getDom } from './ui.js';
import { createTaskManager } from './taskManager.js';

const dom = getDom(); // call important html elements and return them in an object

let calendarApi = null; // variable that will hold the calendars API/object if the calendar is successfully initialized
// check if all calendar related DOM elements exist, prevent nullreference
if (
  dom.dueDate &&
  dom.dueDateBtn &&
  dom.calendarPopover &&
  dom.calPrev &&
  dom.calNext &&
  dom.calTitle &&
  dom.calGrid &&
  dom.calToday &&
  dom.calClear &&
  dom.dueDatePicker
) {
  // assign values to calendar
  // single object with multiple properties
  calendarApi = initCalendar({
    dueDateInput: dom.dueDate,
    dueDateBtn: dom.dueDateBtn,
    calendarPopover: dom.calendarPopover,
    calPrev: dom.calPrev,
    calNext: dom.calNext,
    calTitle: dom.calTitle,
    calGrid: dom.calGrid,
    calToday: dom.calToday,
    calClear: dom.calClear,
    dueDatePicker: dom.dueDatePicker,
  });
}

const manager = createTaskManager({ dom, calendar: calendarApi });
manager.init(); // from taskManager.js (adds listeners, ui, load and show data)
