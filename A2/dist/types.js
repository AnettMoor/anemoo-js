export const STATUSES = ['todo', 'in-progress', 'done'];
export const PRIORITIES = ['low', 'medium', 'high'];
export const RECURRENCE_FREQUENCIES = ['daily', 'weekly', 'monthly'];
export const CATEGORIES = [
    { id: 'c_work', name: 'Work', color: '#4f6fa8', defaultPriority: 'high' },
    { id: 'c_personal', name: 'Personal', color: '#a24a74', defaultPriority: 'medium' },
    { id: 'c_health', name: 'Health', color: '#2dd4bf', defaultPriority: 'high' },
    { id: 'c_shopping', name: 'Shopping', color: '#f59e0b', defaultPriority: 'low' }
];
export const STORAGE_KEY_TASKS = 'task-manager.tasks.v2';
