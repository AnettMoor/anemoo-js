import { CATEGORIES } from './types.js';
import { getTasks, saveTasks, addTask, deleteTask, updateTask } from './storage.js';
import { normalizeTask, sanitizeLoadedTasks, validateTask } from './validation.js';
import { getDom, clearMessage, fillTaskForm, readTaskForm, renderMessage, renderTaskList, resetTaskForm, populateCategorySelect, populateFilterCategorySelect, populateDependsOnSelect, renderStatistics, getSortOptions, getFilterOptions, toggleRecurrenceFields, toggleCustomCategory } from './ui.js';
import { sortTasks, calculateTaskStatistics } from './utilities.js';
function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
}
function normalizeDateQuery(q) {
    const s = (q || '').trim();
    if (!s)
        return null;
    const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (iso) {
        const yyyy = iso[1];
        const mm = iso[2].padStart(2, '0');
        const dd = iso[3].padStart(2, '0');
        return `${dd}-${mm}-${yyyy}`;
    }
    const dmy = s.match(/^(\d{1,2})[\-./](\d{1,2})[\-./](\d{4})$/);
    if (dmy) {
        const dd = dmy[1].padStart(2, '0');
        const mm = dmy[2].padStart(2, '0');
        const yyyy = dmy[3];
        return `${dd}-${mm}-${yyyy}`;
    }
    const compact = s.match(/^(\d{2})(\d{2})(\d{4})$/);
    if (compact) {
        const dd = compact[1];
        const mm = compact[2];
        const yyyy = compact[3];
        return `${dd}-${mm}-${yyyy}`;
    }
    return null;
}
function taskMatchesQuery(task, q) {
    if (!q)
        return true;
    const normalizedDate = normalizeDateQuery(q);
    if (normalizedDate) {
        return (task.dueDate || '') === normalizedDate;
    }
    const hay = `${task.title}\n${task.description}\n${task.dueDate || ''}\n${task.tags.join(' ')}`.toLowerCase();
    return hay.includes(q);
}
function applyFilters(tasks, filters) {
    const { search, status, priority, categoryId } = filters;
    return tasks.filter((t) => {
        if (status && t.status !== status)
            return false;
        if (priority && t.priority !== priority)
            return false;
        if (categoryId) {
            if (categoryId === '__uncategorized__') {
                if (t.categoryId)
                    return false;
            }
            else {
                if (t.categoryId !== categoryId)
                    return false;
            }
        }
        if (!taskMatchesQuery(t, search.toLowerCase()))
            return false;
        return true;
    });
}
export function createTaskManager(deps) {
    const dom = deps?.dom ?? getDom();
    let allTasks = [];
    let allCategories = [];
    let currentEditingId = null;
    function render() {
        const filters = getFilterOptions(dom);
        const sortOptions = getSortOptions(dom);
        let visible = applyFilters(allTasks, filters);
        visible = sortTasks(visible, sortOptions.field, sortOptions.direction);
        renderTaskList(dom, visible, allCategories);
        const stats = calculateTaskStatistics(allTasks, allCategories);
        renderStatistics(dom, stats, allCategories);
    }
    async function load() {
        clearMessage(dom);
        try {
            const raw = await getTasks();
            const sanitized = sanitizeLoadedTasks(raw);
            if (Array.isArray(raw) && sanitized.length !== raw.length) {
                await saveTasks(sanitized);
            }
            allTasks = sanitized;
            allCategories = CATEGORIES;
            populateCategorySelect(dom, allCategories);
            populateFilterCategorySelect(dom, allCategories);
            render();
        }
        catch (err) {
            renderMessage('error', err instanceof Error ? err.message : 'Failed to load tasks.', dom);
            allTasks = [];
            render();
        }
    }
    async function onSubmit(e) {
        e.preventDefault();
        clearMessage(dom);
        try {
            const rawForm = readTaskForm(dom);
            const isRecurring = rawForm.isRecurring;
            let recurrenceRule;
            if (isRecurring) {
                recurrenceRule = {
                    frequency: rawForm.recurrenceFrequency,
                    interval: rawForm.recurrenceInterval,
                    endDate: rawForm.recurrenceEndDate || undefined
                };
            }
            const formData = {
                ...rawForm,
                isRecurring,
                recurrenceRule
            };
            const normalized = normalizeTask(formData, allTasks);
            const isEdit = isNonEmptyString(normalized.id);
            if (isEdit) {
                const validated = validateTask(normalized, { allowId: true }, allTasks);
                await updateTask(validated);
                renderMessage('success', 'Task updated.', dom);
            }
            else {
                const validated = validateTask(normalized, { allowId: false }, allTasks);
                await addTask(validated);
                renderMessage('success', 'Task added.', dom);
            }
            resetTaskForm(dom);
            await load();
        }
        catch (err) {
            renderMessage('error', err instanceof Error ? err.message : 'Could not save task.', dom);
        }
    }
    async function onListClick(e) {
        const target = e.target;
        if (!target)
            return;
        const btn = target.closest('button[data-action]');
        if (!btn)
            return;
        const action = btn.getAttribute('data-action');
        const card = btn.closest('.task');
        const id = card?.getAttribute('data-id');
        if (!id)
            return;
        clearMessage(dom);
        if (action === 'edit') {
            const task = allTasks.find((t) => t.id === id);
            if (!task) {
                renderMessage('error', 'Task not found.', dom);
                return;
            }
            currentEditingId = task.id;
            fillTaskForm(dom, task);
            populateDependsOnSelect(dom, allTasks, task.id);
            deps?.calendar?.syncViewToInput();
            return;
        }
        if (action === 'delete') {
            const task = allTasks.find((t) => t.id === id);
            const title = task ? `"${task.title}"` : 'this task';
            const ok = window.confirm(`Delete ${title}?`);
            if (!ok)
                return;
            try {
                await deleteTask(id);
                renderMessage('success', 'Task deleted.', dom);
                await load();
            }
            catch (err) {
                renderMessage('error', err instanceof Error ? err.message : 'Could not delete task.', dom);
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
            }
            catch (err) {
                renderMessage('error', err instanceof Error ? err.message : 'Could not complete task.', dom);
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
            }
            catch (err) {
                renderMessage('error', err instanceof Error ? err.message : 'Could not mark task as incomplete.', dom);
            }
        }
    }
    function onFiltersChanged() {
        render();
    }
    function onSortChanged() {
        render();
    }
    function onClearFilters() {
        if (dom.search)
            dom.search.value = '';
        if (dom.filterStatus)
            dom.filterStatus.value = '';
        if (dom.filterPriority)
            dom.filterPriority.value = '';
        if (dom.filterCategory)
            dom.filterCategory.value = '';
        if (dom.sortField)
            dom.sortField.value = 'dueDate';
        if (dom.sortDirection)
            dom.sortDirection.value = 'asc';
        render();
    }
    function onRecurringChange() {
        if (dom.isRecurring) {
            toggleRecurrenceFields(dom, dom.isRecurring.checked);
        }
    }
    function onCategoryChange() {
        if (dom.category) {
            const isCustom = dom.category.value === '__custom__';
            toggleCustomCategory(dom, isCustom);
        }
    }
    function init() {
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
        dom.form.addEventListener('submit', onSubmit);
        dom.resetBtn.addEventListener('click', () => {
            clearMessage(dom);
            resetTaskForm(dom);
            currentEditingId = null;
        });
        dom.list.addEventListener('click', onListClick);
        dom.search.addEventListener('input', onFiltersChanged);
        dom.filterStatus.addEventListener('change', onFiltersChanged);
        dom.filterPriority.addEventListener('change', onFiltersChanged);
        dom.filterCategory?.addEventListener('change', onFiltersChanged);
        dom.sortField?.addEventListener('change', onSortChanged);
        dom.sortDirection?.addEventListener('change', onSortChanged);
        dom.clearFiltersBtn.addEventListener('click', onClearFilters);
        dom.isRecurring?.addEventListener('change', onRecurringChange);
        dom.category?.addEventListener('change', onCategoryChange);
        resetTaskForm(dom);
        load();
    }
    return { init, load, render };
}
