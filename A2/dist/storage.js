import { STORAGE_KEY_TASKS } from './types.js';
export async function getTasks() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY_TASKS);
        if (!raw)
            return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed))
            return [];
        return parsed;
    }
    catch (err) {
        console.error('Storage getTasks failed:', err);
        throw new Error('Could not read tasks from storage.');
    }
}
export async function saveTasks(tasks) {
    try {
        localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(tasks));
    }
    catch (err) {
        console.error('Storage saveTasks failed:', err);
        throw new Error('Could not save tasks to storage.');
    }
}
export async function addTask(task) {
    try {
        const tasks = await getTasks();
        tasks.unshift(task);
        await saveTasks(tasks);
        return task;
    }
    catch (err) {
        console.error('Storage addTask failed:', err);
        throw err instanceof Error ? err : new Error('Could not add task.');
    }
}
export async function updateTask(task) {
    try {
        const tasks = await getTasks();
        const idx = tasks.findIndex((t) => t && t.id === task.id);
        if (idx === -1)
            throw new Error('Task not found.');
        tasks[idx] = { ...tasks[idx], ...task };
        await saveTasks(tasks);
        return tasks[idx];
    }
    catch (err) {
        console.error('Storage updateTask failed:', err);
        throw err instanceof Error ? err : new Error('Could not update task.');
    }
}
export async function deleteTask(id) {
    try {
        const tasks = await getTasks();
        const next = tasks.filter((t) => t && t.id !== id);
        if (next.length === tasks.length)
            throw new Error('Task not found.');
        await saveTasks(next);
    }
    catch (err) {
        console.error('Storage deleteTask failed:', err);
        throw err instanceof Error ? err : new Error('Could not delete task.');
    }
}
export const storageApi = {
    getTasks,
    saveTasks,
    addTask,
    updateTask,
    deleteTask
};
