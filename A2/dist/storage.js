import { STORAGE_KEY_TASKS, STORAGE_KEY_CATEGORIES } from './types.js';
const DEFAULT_CATEGORIES = [
    { id: 'c_work', name: 'Work', color: '#4f6fa8', defaultPriority: 'high' },
    { id: 'c_personal', name: 'Personal', color: '#a24a74', defaultPriority: 'medium' },
    { id: 'c_health', name: 'Health', color: '#2dd4bf', defaultPriority: 'high' },
    { id: 'c_shopping', name: 'Shopping', color: '#f59e0b', defaultPriority: 'low' }
];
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
export async function getCategories() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY_CATEGORIES);
        if (!raw) {
            await saveCategories(DEFAULT_CATEGORIES);
            return DEFAULT_CATEGORIES;
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            await saveCategories(DEFAULT_CATEGORIES);
            return DEFAULT_CATEGORIES;
        }
        return parsed;
    }
    catch (err) {
        console.error('Storage getCategories failed:', err);
        return DEFAULT_CATEGORIES;
    }
}
export async function saveCategories(categories) {
    try {
        localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(categories));
    }
    catch (err) {
        console.error('Storage saveCategories failed:', err);
        throw new Error('Could not save categories to storage.');
    }
}
export async function addCategory(category) {
    try {
        const categories = await getCategories();
        categories.push(category);
        await saveCategories(categories);
        return category;
    }
    catch (err) {
        console.error('Storage addCategory failed:', err);
        throw err instanceof Error ? err : new Error('Could not add category.');
    }
}
export async function updateCategory(category) {
    try {
        const categories = await getCategories();
        const idx = categories.findIndex((c) => c && c.id === category.id);
        if (idx === -1)
            throw new Error('Category not found.');
        categories[idx] = { ...categories[idx], ...category };
        await saveCategories(categories);
        return categories[idx];
    }
    catch (err) {
        console.error('Storage updateCategory failed:', err);
        throw err instanceof Error ? err : new Error('Could not update category.');
    }
}
export async function deleteCategory(id) {
    try {
        const categories = await getCategories();
        const next = categories.filter((c) => c && c.id !== id);
        if (next.length === categories.length)
            throw new Error('Category not found.');
        await saveCategories(next);
        const tasks = await getTasks();
        const updatedTasks = tasks.map(task => {
            if (task.categoryId === id) {
                return { ...task, categoryId: undefined };
            }
            return task;
        });
        await saveTasks(updatedTasks);
    }
    catch (err) {
        console.error('Storage deleteCategory failed:', err);
        throw err instanceof Error ? err : new Error('Could not delete category.');
    }
}
export const storageApi = {
    getTasks,
    saveTasks,
    addTask,
    updateTask,
    deleteTask,
    getCategories,
    saveCategories
};
