const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
}
function formatDateDDMMYYYY(d) {
    const day = String(d.getDate()).padStart(2, '0');
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const y = d.getFullYear();
    return `${day}-${m}-${y}`;
}
function startOfMonth(d) {
    return new Date(d.getFullYear(), d.getMonth(), 1);
}
function addMonths(d, delta) {
    return new Date(d.getFullYear(), d.getMonth() + delta, 1);
}
function mondayIndex(date) {
    const js = date.getDay();
    return (js + 6) % 7;
}
function sameYMD(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function monthTitle(d) {
    return d.toLocaleString(undefined, { month: 'long', year: 'numeric' });
}
function parseDDMMYYYY(s) {
    if (!isNonEmptyString(s))
        return null;
    const match = /^\s*(\d{2})-(\d{2})-(\d{4})\s*$/.exec(s);
    if (!match)
        return null;
    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day))
        return null;
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day)
        return null;
    return date;
}
function getSelectedDateFromInput(dueDateInput) {
    const raw = (dueDateInput.value || '').trim();
    const dmy = parseDDMMYYYY(raw);
    if (dmy)
        return dmy;
    const ms = Date.parse(raw);
    if (!Number.isNaN(ms)) {
        const d = new Date(ms);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    }
    return null;
}
function renderCalendar(params) {
    const { calTitle, calGrid, viewDate, selectedDate } = params;
    const viewStart = startOfMonth(viewDate);
    calTitle.textContent = monthTitle(viewStart);
    const today = new Date();
    const todayYMD = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const firstDow = mondayIndex(viewStart);
    const gridStart = new Date(viewStart);
    gridStart.setDate(viewStart.getDate() - firstDow);
    const cells = [];
    for (const name of DOW) {
        cells.push(`<div class="calDow">${name}</div>`);
    }
    for (let i = 0; i < 42; i++) {
        const d = new Date(gridStart);
        d.setDate(gridStart.getDate() + i);
        const isOutside = d.getMonth() !== viewStart.getMonth();
        const isToday = sameYMD(d, todayYMD);
        const isSelected = selectedDate ? sameYMD(d, selectedDate) : false;
        const cls = ['calDay'];
        if (isOutside)
            cls.push('isOutside');
        if (isToday)
            cls.push('isToday');
        if (isSelected)
            cls.push('isSelected');
        const dmy = formatDateDDMMYYYY(d);
        cells.push(`<div class="${cls.join(' ')}" role="button" tabindex="0" data-date="${dmy}" aria-label="${dmy}">${d.getDate()}</div>`);
    }
    calGrid.innerHTML = cells.join('');
}
export function initCalendar(dom) {
    let viewDate = new Date();
    function forceHidePopover() {
        dom.calendarPopover.hidden = true;
        dom.calendarPopover.classList.remove('open', 'active', 'show', 'isOpen', 'is-open');
        dom.calendarPopover.setAttribute('aria-hidden', 'true');
        dom.dueDateBtn.setAttribute('aria-expanded', 'false');
        const all = document.querySelectorAll('#calendarPopover, .calendarPopover');
        for (const el of all) {
            if (!(el instanceof HTMLElement))
                continue;
            el.hidden = true;
            el.classList.remove('open', 'active', 'show', 'isOpen', 'is-open');
            el.setAttribute('aria-hidden', 'true');
        }
    }
    function syncViewToInput() {
        const selected = getSelectedDateFromInput(dom.dueDateInput);
        if (selected) {
            viewDate = new Date(selected.getFullYear(), selected.getMonth(), 1);
        }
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
        renderCalendar({
            calTitle: dom.calTitle,
            calGrid: dom.calGrid,
            viewDate,
            selectedDate: selected
        });
    }
    function close() {
        forceHidePopover();
    }
    function toggle() {
        if (dom.calendarPopover.hidden)
            open();
        else
            close();
    }
    function setDueDate(ymd) {
        dom.dueDateInput.value = ymd;
        dom.onChange?.(ymd);
        close();
        requestAnimationFrame(() => close());
    }
    function onGridClick(e) {
        const target = e.target;
        if (!target)
            return;
        const cell = target.closest('[data-date]');
        if (!cell)
            return;
        const ymd = cell.getAttribute('data-date');
        if (!ymd)
            return;
        setDueDate(ymd);
    }
    function onGridKeydown(e) {
        const target = e.target;
        if (!target)
            return;
        const cell = target.closest('[data-date]');
        if (!cell)
            return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const ymd = cell.getAttribute('data-date');
            if (ymd)
                setDueDate(ymd);
        }
    }
    function onDocumentPointerDown(e) {
        if (dom.calendarPopover.hidden)
            return;
        const target = e.target;
        if (!target)
            return;
        if (!dom.dueDatePicker.contains(target))
            close();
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
                renderCalendar({
                    calTitle: dom.calTitle,
                    calGrid: dom.calGrid,
                    viewDate,
                    selectedDate: selected
                });
            }
        }
    }
    syncViewToInput();
    dom.dueDateBtn.addEventListener('click', () => {
        syncViewToInput();
        toggle();
    });
    dom.dueDateInput.addEventListener('focus', onDueDateFocus);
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
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape')
            close();
    });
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
