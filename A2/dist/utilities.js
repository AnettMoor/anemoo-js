export function filterByProperty(items, key, value) {
    return items.filter((item) => item[key] === value);
}
export function filterByArrayProperty(items, key, value) {
    return items.filter((item) => {
        const prop = item[key];
        if (Array.isArray(prop)) {
            return prop.includes(value);
        }
        return false;
    });
}
export function sortByProperty(items, key, direction) {
    const sorted = [...items];
    sorted.sort((a, b) => {
        const aVal = a[key];
        const bVal = b[key];
        if (aVal == null && bVal == null)
            return 0;
        if (aVal == null)
            return direction === 'asc' ? 1 : -1;
        if (bVal == null)
            return direction === 'asc' ? -1 : 1;
        let comparison = 0;
        if (typeof aVal === 'string' && typeof bVal === 'string') {
            comparison = aVal.localeCompare(bVal);
        }
        else if (typeof aVal === 'number' && typeof bVal === 'number') {
            comparison = aVal - bVal;
        }
        else {
            comparison = String(aVal).localeCompare(String(bVal));
        }
        return direction === 'asc' ? comparison : -comparison;
    });
    return sorted;
}
export function calculateGroupedStatistics(items, groupBy) {
    const stats = {};
    for (const item of items) {
        const key = item[groupBy];
        const groupName = key == null ? 'uncategorized' : String(key);
        stats[groupName] = (stats[groupName] || 0) + 1;
    }
    return stats;
}
export function calculateTaskStatistics(tasks, categories = []) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const stats = {
        total: tasks.length,
        completed: 0,
        overdue: 0,
        byPriority: {
            low: 0,
            medium: 0,
            high: 0
        },
        byCategory: {}
    };
    for (const task of tasks) {
        if (task.status === 'done') {
            stats.completed++;
        }
        if (task.dueDate && task.status !== 'done') {
            const dueDate = parseDate(task.dueDate);
            if (dueDate && dueDate < today) {
                stats.overdue++;
            }
        }
        if (task.priority in stats.byPriority) {
            stats.byPriority[task.priority]++;
        }
        const catId = task.categoryId || 'uncategorized';
        stats.byCategory[catId] = (stats.byCategory[catId] || 0) + 1;
    }
    return stats;
}
export function parseDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string')
        return null;
    const match = /^\s*(\d{2})-(\d{2})-(\d{4})\s*$/.exec(dateStr);
    if (!match)
        return null;
    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
        return null;
    }
    return date;
}
export function formatDate(date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
}
export function isOverdue(dueDate) {
    if (!dueDate)
        return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = parseDate(dueDate);
    if (!due)
        return false;
    return due < today;
}
export function isDueToday(dueDate) {
    if (!dueDate)
        return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = parseDate(dueDate);
    if (!due)
        return false;
    return due.getTime() === today.getTime();
}
export function daysUntilDue(dueDate) {
    if (!dueDate)
        return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = parseDate(dueDate);
    if (!due)
        return null;
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.round((due.getTime() - today.getTime()) / msPerDay);
}
export function formatDueInLabel(days) {
    if (days == null)
        return '';
    if (days === 0)
        return 'Due today';
    if (days === 1)
        return 'Due in 1 day';
    if (days > 1)
        return `Due in ${days} days`;
    if (days === -1)
        return 'Overdue by 1 day';
    return `Overdue by ${Math.abs(days)} days`;
}
export function generateId() {
    return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}
export function generateCategoryId() {
    return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}
export function sortTasks(tasks, sortField, sortDirection) {
    if (sortField === 'priority') {
        const priorityOrder = {
            high: 3,
            medium: 2,
            low: 1
        };
        const sorted = [...tasks];
        sorted.sort((a, b) => {
            const aPriority = priorityOrder[a.priority] || 0;
            const bPriority = priorityOrder[b.priority] || 0;
            const comparison = aPriority - bPriority;
            return sortDirection === 'asc' ? comparison : -comparison;
        });
        return sorted;
    }
    return sortByProperty(tasks, sortField, sortDirection);
}
export function hasUnmetDependencies(task, allTasks) {
    if (!task.dependsOn || task.dependsOn.length === 0)
        return false;
    for (const depId of task.dependsOn) {
        const dependentTask = allTasks.find(t => t.id === depId);
        if (!dependentTask || dependentTask.status !== 'done') {
            return true;
        }
    }
    return false;
}
export function getUnmetDependencyTitles(task, allTasks) {
    if (!task.dependsOn || task.dependsOn.length === 0)
        return [];
    const unmet = [];
    for (const depId of task.dependsOn) {
        const dependentTask = allTasks.find(t => t.id === depId);
        if (!dependentTask || dependentTask.status !== 'done') {
            unmet.push(dependentTask?.title || `Task (${depId})`);
        }
    }
    return unmet;
}
export function getNextOccurrence(task) {
    if (!task.isRecurring || !task.recurrenceRule)
        return null;
    const rule = task.recurrenceRule;
    const baseDate = task.dueDate ? parseDate(task.dueDate) : new Date();
    if (!baseDate)
        return null;
    if (rule.endDate) {
        const endDate = parseDate(rule.endDate);
        if (endDate && baseDate >= endDate)
            return null;
    }
    const nextDate = new Date(baseDate);
    switch (rule.frequency) {
        case 'daily':
            nextDate.setDate(nextDate.getDate() + rule.interval);
            break;
        case 'weekly':
            nextDate.setDate(nextDate.getDate() + (7 * rule.interval));
            break;
        case 'monthly':
            nextDate.setMonth(nextDate.getMonth() + rule.interval);
            break;
    }
    if (rule.endDate) {
        const endDate = parseDate(rule.endDate);
        if (endDate && nextDate > endDate)
            return null;
    }
    return nextDate;
}
export function escapeHtml(text) {
    return String(text)
        .replaceAll('&', '&')
        .replaceAll('<', '<')
        .replaceAll('>', '>')
        .replaceAll('"', '"')
        .replaceAll("'", '&#039;');
}
export function badgeClassForStatus(status) {
    if (status === 'done')
        return 'ok';
    if (status === 'in-progress')
        return 'warn';
    return '';
}
export function badgeClassForPriority(priority) {
    if (priority === 'high')
        return 'danger';
    if (priority === 'medium')
        return 'warn';
    return '';
}
