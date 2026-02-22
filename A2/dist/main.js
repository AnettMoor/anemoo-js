import { initCalendar } from './calendar.js';
import { getDom } from './ui.js';
import { createTaskManager } from './taskManager.js';
const dom = getDom();
let calendarApi = null;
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
if (calendarElements.every(el => el !== null)) {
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
        dueDatePicker: dom.dueDatePicker
    });
}
const manager = createTaskManager({
    dom,
    calendar: calendarApi ?? undefined
});
manager.init();
