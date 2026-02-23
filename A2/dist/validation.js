import { STATUSES, PRIORITIES, RECURRENCE_FREQUENCIES } from './types.js';
import { generateId } from './utilities.js';
function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
}
export function createId() {
    return generateId();
}
function normalizeDueDate(value) {
    if (value == null)
        return null;
    if (typeof value !== 'string')
        throw new Error('Due date must be a string.');
    const s = value.trim();
    if (!s)
        return null;
    const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(s);
    if (!match)
        throw new Error('Due date must be in format dd-mm-yyyy (e.g. 09-02-2026).');
    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
        throw new Error('Due date is not a valid date.');
    }
    return s;
}
function normalizeTags(value) {
    if (value == null)
        return [];
    if (Array.isArray(value)) {
        return value
            .filter((t) => typeof t === 'string')
            .map((t) => t.trim())
            .filter(Boolean);
    }
    if (typeof value === 'string') {
        return value
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
    }
    throw new Error('Tags must be an array of strings.');
}
function normalizeRecurrenceRule(value) {
    if (!value || typeof value !== 'object')
        return undefined;
    const rule = value;
    if (!rule.frequency)
        return undefined;
    if (!RECURRENCE_FREQUENCIES.includes(rule.frequency)) {
        throw new Error(`Recurrence frequency must be one of: ${RECURRENCE_FREQUENCIES.join(', ')}.`);
    }
    const interval = typeof rule.interval === 'number' ? rule.interval : 1;
    if (interval < 1)
        throw new Error('Recurrence interval must be at least 1.');
    let endDate;
    if (rule.endDate) {
        endDate = normalizeDueDate(rule.endDate) ?? undefined;
    }
    return {
        frequency: rule.frequency,
        interval,
        endDate
    };
}
function normalizeDependsOn(value, tasks) {
    if (!value)
        return [];
    if (typeof value === 'string') {
        return value
            .split(',')
            .map(item => item.trim())
            .filter(Boolean)
            .map(item => {
            if (tasks && tasks.length > 0) {
                const foundByTitle = tasks.find(t => t.title.toLowerCase() === item.toLowerCase());
                if (foundByTitle) {
                    return foundByTitle.id;
                }
            }
            return item;
        });
    }
    if (Array.isArray(value)) {
        return value
            .filter((id) => typeof id === 'string')
            .map(id => id.trim())
            .filter(Boolean);
    }
    return [];
}
export function normalizeTask(input, tasks) {
    if (!input || typeof input !== 'object')
        return {};
    const obj = input;
    return {
        id: typeof obj.id === 'string' ? obj.id.trim() : '',
        title: typeof obj.title === 'string' ? obj.title : '',
        description: typeof obj.description === 'string' ? obj.description : '',
        status: (typeof obj.status === 'string' ? obj.status : ''),
        priority: (typeof obj.priority === 'string' ? obj.priority : ''),
        dueDate: typeof obj.dueDate === 'string' ? obj.dueDate : '',
        tags: normalizeTags(obj.tags),
        categoryId: typeof obj.categoryId === 'string' ? obj.categoryId.trim() : undefined,
        isRecurring: typeof obj.isRecurring === 'boolean' ? obj.isRecurring :
            typeof obj.isRecurring === 'string' ? obj.isRecurring === 'true' : false,
        recurrenceRule: normalizeRecurrenceRule(obj.recurrenceRule),
        dependsOn: normalizeDependsOn(obj.dependsOn, tasks)
    };
}
export function validateTask(input, options = {}, tasks) {
    if (!input || typeof input !== 'object')
        throw new Error('Task must be an object.');
    const obj = input;
    const id = options.allowId && isNonEmptyString(obj.id)
        ? obj.id.trim()
        : createId();
    if (!isNonEmptyString(obj.title))
        throw new Error('Title is required.');
    const title = obj.title.trim();
    const description = typeof obj.description === 'string' ? obj.description.trim() : '';
    if (!isNonEmptyString(obj.status))
        throw new Error('Status is required.');
    const status = obj.status.trim();
    if (!STATUSES.includes(status))
        throw new Error(`Status must be one of: ${STATUSES.join(', ')}.`);
    if (!isNonEmptyString(obj.priority))
        throw new Error('Priority is required.');
    const priority = obj.priority.trim();
    if (!PRIORITIES.includes(priority))
        throw new Error(`Priority must be one of: ${PRIORITIES.join(', ')}.`);
    const dueDate = normalizeDueDate(obj.dueDate);
    const tags = normalizeTags(obj.tags);
    const categoryId = isNonEmptyString(obj.categoryId) ? obj.categoryId.trim() : undefined;
    const isRecurring = typeof obj.isRecurring === 'boolean' ? obj.isRecurring : false;
    let recurrenceRule;
    if (isRecurring) {
        recurrenceRule = normalizeRecurrenceRule(obj.recurrenceRule);
        if (!recurrenceRule)
            throw new Error('Recurrence rule is required for recurring tasks.');
    }
    const dependsOn = normalizeDependsOn(obj.dependsOn, tasks);
    return {
        id,
        title,
        description,
        status,
        priority,
        dueDate,
        tags,
        categoryId,
        isRecurring,
        recurrenceRule,
        dependsOn
    };
}
export function sanitizeLoadedTasks(raw) {
    if (!Array.isArray(raw))
        return [];
    const out = [];
    for (const item of raw) {
        try {
            const task = validateTask(item, { allowId: true });
            out.push(task);
        }
        catch {
        }
    }
    return out;
}
export function validateCategory(input, options = {}) {
    if (!input || typeof input !== 'object')
        throw new Error('Category must be an object.');
    const obj = input;
    const id = options.allowId && isNonEmptyString(obj.id)
        ? obj.id.trim()
        : generateId();
    if (!isNonEmptyString(obj.name))
        throw new Error('Category name is required.');
    const name = obj.name.trim();
    if (!isNonEmptyString(obj.color))
        throw new Error('Category color is required.');
    const color = obj.color.trim();
    let defaultPriority;
    if (obj.defaultPriority) {
        defaultPriority = obj.defaultPriority.trim();
        if (!PRIORITIES.includes(defaultPriority)) {
            throw new Error(`Default priority must be one of: ${PRIORITIES.join(', ')}.`);
        }
    }
    return { id, name, color, defaultPriority };
}
export function sanitizeLoadedCategories(raw) {
    if (!Array.isArray(raw))
        return [];
    const out = [];
    for (const item of raw) {
        try {
            const category = validateCategory(item, { allowId: true });
            out.push(category);
        }
        catch {
        }
    }
    return out;
}
