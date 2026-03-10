import { escapeHtml, daysUntilDue, formatDueInLabel, badgeClassForStatus, badgeClassForPriority, hasUnmetDependencies } from './utilities.js';
export function getDom() {
    return {
        message: document.getElementById('message'),
        form: document.getElementById('taskForm'),
        taskId: document.getElementById('taskId'),
        title: document.getElementById('title'),
        description: document.getElementById('description'),
        status: document.getElementById('status'),
        priority: document.getElementById('priority'),
        dueDate: document.getElementById('dueDate'),
        tags: document.getElementById('tags'),
        category: document.getElementById('category'),
        categoryCustom: document.getElementById('categoryCustom'),
        isRecurring: document.getElementById('isRecurring'),
        recurrenceFrequency: document.getElementById('recurrenceFrequency'),
        recurrenceInterval: document.getElementById('recurrenceInterval'),
        recurrenceEndDate: document.getElementById('recurrenceEndDate'),
        dependsOn: document.getElementById('dependsOn'),
        saveBtn: document.getElementById('saveBtn'),
        resetBtn: document.getElementById('resetBtn'),
        list: document.getElementById('taskList'),
        countPill: document.getElementById('countPill'),
        search: document.getElementById('search'),
        filterStatus: document.getElementById('filterStatus'),
        filterPriority: document.getElementById('filterPriority'),
        filterCategory: document.getElementById('filterCategory'),
        sortField: document.getElementById('sortField'),
        sortDirection: document.getElementById('sortDirection'),
        clearFiltersBtn: document.getElementById('clearFiltersBtn'),
        statsSection: document.getElementById('statsSection'),
        statsTotal: document.getElementById('statsTotal'),
        statsCompleted: document.getElementById('statsCompleted'),
        statsOverdue: document.getElementById('statsOverdue'),
        statsByPriority: document.getElementById('statsByPriority'),
        statsByCategory: document.getElementById('statsByCategory'),
        dueDateBtn: document.getElementById('dueDateBtn'),
        calendarPopover: document.getElementById('calendarPopover'),
        calPrev: document.getElementById('calPrev'),
        calNext: document.getElementById('calNext'),
        calTitle: document.getElementById('calTitle'),
        calGrid: document.getElementById('calGrid'),
        calToday: document.getElementById('calToday'),
        calClear: document.getElementById('calClear'),
        dueDatePicker: document.getElementById('dueDatePicker')
    };
}
export function renderMessage(type, text, dom) {
    if (!dom.message)
        return;
    dom.message.hidden = false;
    dom.message.classList.remove('error', 'success');
    if (type)
        dom.message.classList.add(type);
    dom.message.textContent = text;
}
export function clearMessage(dom) {
    if (!dom.message)
        return;
    dom.message.hidden = true;
    dom.message.textContent = '';
    dom.message.classList.remove('error', 'success');
}
export function setFormMode(dom, mode) {
    if (!dom.saveBtn)
        return;
    dom.saveBtn.textContent = mode === 'edit' ? 'Update task' : 'Add task';
}
export function readTaskForm(dom) {
    let categoryId = dom.category?.value ?? '';
    if (categoryId === '__custom__') {
        categoryId = dom.categoryCustom?.value ?? '';
    }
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
        dependsOn: dom.dependsOn?.value ? [dom.dependsOn.value] : []
    };
}
export function resetTaskForm(dom) {
    if (dom.taskId)
        dom.taskId.value = '';
    if (dom.title)
        dom.title.value = '';
    if (dom.description)
        dom.description.value = '';
    if (dom.status)
        dom.status.value = '';
    if (dom.priority)
        dom.priority.value = '';
    if (dom.dueDate)
        dom.dueDate.value = '';
    if (dom.tags)
        dom.tags.value = '';
    if (dom.category)
        dom.category.value = '';
    if (dom.categoryCustom) {
        dom.categoryCustom.value = '';
        dom.categoryCustom.style.display = 'none';
    }
    if (dom.isRecurring)
        dom.isRecurring.checked = false;
    if (dom.recurrenceFrequency)
        dom.recurrenceFrequency.value = 'weekly';
    if (dom.recurrenceInterval)
        dom.recurrenceInterval.value = '1';
    if (dom.recurrenceEndDate)
        dom.recurrenceEndDate.value = '';
    if (dom.dependsOn)
        dom.dependsOn.value = '';
    toggleRecurrenceFields(dom, false);
    setFormMode(dom, 'create');
}
export function toggleRecurrenceFields(dom, show) {
    const recurrenceSection = document.getElementById('recurrenceSection');
    if (recurrenceSection) {
        recurrenceSection.hidden = !show;
    }
}
export function toggleCustomCategory(dom, showCustom) {
    if (dom.categoryCustom) {
        dom.categoryCustom.style.display = showCustom ? 'block' : 'none';
    }
}
export function fillTaskForm(dom, task) {
    if (dom.taskId)
        dom.taskId.value = task.id;
    if (dom.title)
        dom.title.value = task.title;
    if (dom.description)
        dom.description.value = task.description;
    if (dom.status)
        dom.status.value = task.status;
    if (dom.priority)
        dom.priority.value = task.priority;
    if (dom.dueDate)
        dom.dueDate.value = task.dueDate ?? '';
    if (dom.tags)
        dom.tags.value = task.tags.join(', ');
    if (dom.category) {
        const categoryId = task.categoryId ?? '';
        const presetCategories = ['c_work', 'c_personal', 'c_health', 'c_shopping'];
        if (presetCategories.includes(categoryId)) {
            dom.category.value = categoryId;
            if (dom.categoryCustom) {
                dom.categoryCustom.value = '';
                dom.categoryCustom.style.display = 'none';
            }
        }
        else if (categoryId) {
            dom.category.value = '__custom__';
            if (dom.categoryCustom) {
                dom.categoryCustom.value = categoryId;
                dom.categoryCustom.style.display = 'block';
            }
        }
        else {
            dom.category.value = '';
            if (dom.categoryCustom) {
                dom.categoryCustom.value = '';
                dom.categoryCustom.style.display = 'none';
            }
        }
    }
    if (dom.isRecurring)
        dom.isRecurring.checked = task.isRecurring ?? false;
    if (task.recurrenceRule) {
        if (dom.recurrenceFrequency)
            dom.recurrenceFrequency.value = task.recurrenceRule.frequency;
        if (dom.recurrenceInterval)
            dom.recurrenceInterval.value = String(task.recurrenceRule.interval);
        if (dom.recurrenceEndDate)
            dom.recurrenceEndDate.value = task.recurrenceRule.endDate ?? '';
    }
    else {
        if (dom.recurrenceFrequency)
            dom.recurrenceFrequency.value = 'weekly';
        if (dom.recurrenceInterval)
            dom.recurrenceInterval.value = '1';
        if (dom.recurrenceEndDate)
            dom.recurrenceEndDate.value = '';
    }
    if (dom.dependsOn && task.dependsOn && task.dependsOn.length > 0) {
        dom.dependsOn.value = task.dependsOn[0];
    }
    else if (dom.dependsOn) {
        dom.dependsOn.value = '';
    }
    toggleRecurrenceFields(dom, task.isRecurring ?? false);
    setFormMode(dom, 'edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
export function renderTaskList(dom, tasks, categories = []) {
    if (dom.countPill)
        dom.countPill.textContent = String(tasks.length);
    if (!dom.list)
        return;
    if (tasks.length === 0) {
        dom.list.innerHTML = '<div class="muted">No tasks match your filters.</div>';
        return;
    }
    const categoryMap = new Map(categories.map(c => [c.id, c]));
    dom.list.innerHTML = tasks
        .map((task) => {
        const tags = task.tags.length
            ? task.tags
                .map((tag) => `<span class="badge">#${escapeHtml(tag)}</span>`)
                .join('')
            : '';
        const dueInDays = daysUntilDue(task.dueDate);
        const dueInLabel = formatDueInLabel(dueInDays);
        const dueIn = dueInLabel
            ? `<div class="dueIn ${dueInDays != null && dueInDays < 0 ? 'isOverdue' : ''}">${escapeHtml(dueInLabel)}</div>`
            : '';
        const due = task.dueDate ? `<div><strong>Due:</strong> ${escapeHtml(task.dueDate)}</div>` : '';
        const desc = task.description
            ? `<div><strong>Description:</strong> ${escapeHtml(task.description)}</div>`
            : '';
        let category = '';
        if (task.categoryId) {
            if (categoryMap.has(task.categoryId)) {
                const cat = categoryMap.get(task.categoryId);
                category = `<span class="badge" style="background-color: ${cat.color}20; border-color: ${cat.color}">${escapeHtml(cat.name)}</span>`;
            }
            else {
                category = `<span class="badge">${escapeHtml(task.categoryId)}</span>`;
            }
        }
        const recurring = task.isRecurring
            ? `<span class="badge">🔄 Recurring</span>`
            : '';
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
export function populateCategorySelect(_dom, _categories, _selectedId) {
}
export function populateFilterCategorySelect(dom, categories) {
    if (!dom.filterCategory)
        return;
    while (dom.filterCategory.options.length > 2) {
        dom.filterCategory.remove(2);
    }
    for (const cat of categories) {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = cat.name;
        option.style.color = cat.color;
        dom.filterCategory.appendChild(option);
    }
}
export function populateDependsOnSelect(_dom, _tasks, _currentTaskId) {
}
export function renderStatistics(dom, stats, categories = []) {
    if (!dom.statsSection)
        return;
    dom.statsSection.hidden = false;
    if (dom.statsTotal)
        dom.statsTotal.textContent = String(stats.total);
    if (dom.statsCompleted)
        dom.statsCompleted.textContent = String(stats.completed);
    if (dom.statsOverdue)
        dom.statsOverdue.textContent = String(stats.overdue);
    if (dom.statsByPriority) {
        dom.statsByPriority.innerHTML = `
      <li>High: ${stats.byPriority.high}</li>
      <li>Medium: ${stats.byPriority.medium}</li>
      <li>Low: ${stats.byPriority.low}</li>
    `;
    }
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
export function getSortOptions(dom) {
    return {
        field: dom.sortField?.value || 'dueDate',
        direction: dom.sortDirection?.value || 'asc'
    };
}
export function getFilterOptions(dom) {
    return {
        search: dom.search?.value ?? '',
        status: dom.filterStatus?.value ?? '',
        priority: dom.filterPriority?.value ?? '',
        categoryId: dom.filterCategory?.value ?? ''
    };
}
