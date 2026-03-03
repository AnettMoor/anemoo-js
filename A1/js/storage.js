/*
  storage.js
  Purpose: Async CRUD wrapper around localStorage for persisting tasks.
*/

'use strict';

// defines the single localstorage key under which all tasks are stored
const STORAGE_KEY = 'task-manager.tasks.v1';

// documents are expected in the shape of a task object
/** @typedef {{id:string,title:string,description:string,status:string,priority:string,dueDate:string|null,tags:string[]}} Task */

/** @returns {Promise<Task[]>} */
export async function getTasks() {
  // error handling
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return []; // if nothing is stored return an empty array
    const parsed = JSON.parse(raw); // converts saved json string back into a js value
    if (!Array.isArray(parsed)) return []; //  If parsed value isn’t an array, return empty array (basic validation / corruption guard).
    return parsed;

    // if error/issues log and show error message
  } catch (err) {
    console.error('Storage getTasks failed:', err);
    throw new Error('Could not read tasks from storage.');
  }
}

/** @param {Task[]} tasks */
export async function saveTasks(tasks) {
  try {
    // serialize tasks to json and write to storage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Storage saveTasks failed:', err);
    throw new Error('Could not save tasks to storage.');
  }
}

/** @param {Task} task */
export async function addTask(task) {
  try {
    const tasks = await getTasks();
    tasks.unshift(task); // inserts the new task at the beginning (so newest appears first).
    await saveTasks(tasks); // Saves updated list back to storage.
    return task;
  } catch (err) {
    console.error('Storage addTask failed:', err);
    throw err instanceof Error ? err : new Error('Could not add task.');
  }
}

/** @param {Task} task */
export async function updateTask(task) {
  try {
    const tasks = await getTasks(); // load current tasks
    const idx = tasks.findIndex((t) => t && t.id === task.id); // find index of the task with matching id
    if (idx === -1) throw new Error('Task not found.');
    tasks[idx] = { ...tasks[idx], ...task }; // update the task with new values (keep old values for fields that are not provided)
    await saveTasks(tasks); // save back to storage
    return tasks[idx]; // return the updated task
  } catch (err) {
    console.error('Storage updateTask failed:', err);
    throw err instanceof Error ? err : new Error('Could not update task.');
  }
}

/** @param {string} id */
export async function deleteTask(id) {
  try {
    const tasks = await getTasks(); // load current tasks
    const next = tasks.filter((t) => t && t.id !== id); //create a new array excluding the task with that id
    if (next.length === tasks.length) throw new Error('Task not found.'); //  If lengths are equal, nothing was removed → task wasn’t found → throw error.
    await saveTasks(next);
  } catch (err) {
    console.error('Storage deleteTask failed:', err);
    throw err instanceof Error ? err : new Error('Could not delete task.');
  }
}

// All functions are async even though localStorage is synchronous
// this keeps a consistent async API for the rest of the app (and makes it easier to swap in a real async backend later)
