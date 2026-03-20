/*
  utilities.ts
  Purpose: Generic utility functions for the Task Manager application. (A1 was in ui)
  SORTING, FILTERING, STATS
*/

import type { Task, Priority, TaskStatistics, SortField, SortDirection, Category, Status } from './types.js';

/**
 * Filter items by a specific property value.
 * @param items - Array of items to filter
 * @param key - Property key to filter by
 * @param value - Value to match
 * @returns Filtered array
 */
export function filterByProperty<T, K extends keyof T>( //k must be a valid key of t
  items: T[],
  key: K,
  value: T[K]
): T[] {
  return items.filter((item) => item[key] === value);
}

/**
 * Filter items by a property that might be an array containing the value.
 * @param items - Array of items to filter
 * @param key - Property key (must be an array)
 * @param value - Value to check if contained in the array
 * @returns Filtered array
 */
export function filterByArrayProperty<T, K extends keyof T>(
  items: T[],
  key: K,
  value: string
): T[] {
  return items.filter((item) => {
    const prop = item[key];
    if (Array.isArray(prop)) { //check if property is in array
      return prop.includes(value);
    }
    return false;
  });
}

/**
 * Sort items by a specific property.
 * @param items - Array of items to sort
 * @param key - Property key to sort by
 * @param direction - Sort direction ('asc' or 'desc')
 * @returns Sorted array (new array, does not mutate)
 */
export function sortByProperty<T>(
  items: T[],
  key: keyof T,
  direction: SortDirection
): T[] {
  const sorted = [...items];
  
  sorted.sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];
    
    // Handle null/undefined values
    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return direction === 'asc' ? 1 : -1;
    if (bVal == null) return direction === 'asc' ? -1 : 1;
    
    // Compare values
    let comparison = 0;
    
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      comparison = aVal.localeCompare(bVal);
    } else if (typeof aVal === 'number' && typeof bVal === 'number') {
      comparison = aVal - bVal;
    } else {
      comparison = String(aVal).localeCompare(String(bVal));
    }
    
    return direction === 'asc' ? comparison : -comparison;
  });
  
  return sorted;
}

/**
 * Calculate grouped statistics by a specific property.
 * @param items - Array of items to group
 * @param groupBy - Property key to group by
 * @returns Record of group names to counts
 */
export function calculateGroupedStatistics<T>(
  items: T[],
  groupBy: keyof T
): Record<string, number> {
  const stats: Record<string, number> = {};
  
  for (const item of items) {
    const key = item[groupBy];
    const groupName = key == null ? 'uncategorized' : String(key);
    stats[groupName] = (stats[groupName] || 0) + 1;
  }
  
  return stats;
}

/**
 * Calculate task statistics.
 * @param tasks - Array of tasks
 * @param categories - Array of categories (optional)
 * @returns TaskStatistics object
 */
export function calculateTaskStatistics(
  tasks: Task[],
  categories: Category[] = []
): TaskStatistics {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const stats: TaskStatistics = {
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
    // Count by status
    if (task.status === 'done') {
      stats.completed++;
    }
    
    // Count overdue
    if (task.dueDate && task.status !== 'done') {
      const dueDate = parseDate(task.dueDate);
      if (dueDate && dueDate < today) {
        stats.overdue++;
      }
    }
    
    // Count by priority
    if (task.priority in stats.byPriority) {
      stats.byPriority[task.priority]++;
    }
    
    // Count by category
    const catId = task.categoryId || 'uncategorized';
    stats.byCategory[catId] = (stats.byCategory[catId] || 0) + 1;
  }
  
  return stats;
}

/**
 * Parse a DD-MM-YYYY string into a Date object.
 * @param dateStr - Date string in DD-MM-YYYY format
 * @returns Date object or null if invalid
 */
export function parseDate(dateStr: string | null | undefined): Date | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  
  const match = /^\s*(\d{2})-(\d{2})-(\d{4})\s*$/.exec(dateStr);
  if (!match) return null;
  
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  
  return date;
}

/**
 * Format a Date object to DD-MM-YYYY string.
 * @param date - Date object
 * @returns Formatted date string
 */
export function formatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

/**
 * Check if a date is overdue.
 * @param dueDate - Due date string in DD-MM-YYYY format
 * @returns True if overdue
 */
export function isOverdue(dueDate: string | null | undefined): boolean {
  if (!dueDate) return false;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const due = parseDate(dueDate);
  if (!due) return false;
  
  return due < today;
}

/**
 * Check if a date is due today.
 * @param dueDate - Due date string in DD-MM-YYYY format
 * @returns True if due today
 */
export function isDueToday(dueDate: string | null | undefined): boolean {
  if (!dueDate) return false;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const due = parseDate(dueDate);
  if (!due) return false;
  
  return due.getTime() === today.getTime();
}

/**
 * Get days until due date.
 * @param dueDate - Due date string in DD-MM-YYYY format
 * @returns Number of days until due (negative if overdue), or null if no due date
 */
export function daysUntilDue(dueDate: string | null | undefined): number | null {
  if (!dueDate) return null;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const due = parseDate(dueDate);
  if (!due) return null;
  
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((due.getTime() - today.getTime()) / msPerDay);
}

/**
 * Format due date label.
 * @param days - Number of days until due
 * @returns Formatted label string
 */
export function formatDueInLabel(days: number | null): string {
  if (days == null) return '';
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due in 1 day';
  if (days > 1) return `Due in ${days} days`;
  if (days === -1) return 'Overdue by 1 day';
  return `Overdue by ${Math.abs(days)} days`;
}

/**
 * Generate a unique ID.
 * @returns Unique ID string
 */
export function generateId(): string {
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Generate a category ID.
 * @returns Unique category ID string
 */
export function generateCategoryId(): string {
  return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Sort tasks by multiple fields.
 * @param tasks - Array of tasks
 * @param sortField - Primary sort field
 * @param sortDirection - Sort direction
 * @returns Sorted array
 */
export function sortTasks(
  tasks: Task[],
  sortField: SortField,
  sortDirection: SortDirection
): Task[] {
  // First, handle special cases for priority
  if (sortField === 'priority') {
    const priorityOrder: Record<Priority, number> = {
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
  
  // For other fields, use the generic sort function
  return sortByProperty(tasks, sortField, sortDirection);
}

/**
 * Check if a task has unmet dependencies.
 * @param task - Task to check
 * @param allTasks - All tasks (to check dependency status)
 * @returns True if task has unmet dependencies
 */
export function hasUnmetDependencies(task: Task, allTasks: Task[]): boolean {
  if (!task.dependsOn || task.dependsOn.length === 0) return false;
  
  for (const depId of task.dependsOn) {
    const dependentTask = allTasks.find(t => t.id === depId);
    if (!dependentTask || dependentTask.status !== 'done') {
      return true;
    }
  }
  
  return false;
}

/**
 * Get unmet dependency titles for display.
 * @param task - Task to check
 * @param allTasks - All tasks
 * @returns Array of unmet dependency titles
 */
export function getUnmetDependencyTitles(task: Task, allTasks: Task[]): string[] {
  if (!task.dependsOn || task.dependsOn.length === 0) return [];
  
  const unmet: string[] = [];
  for (const depId of task.dependsOn) {
    const dependentTask = allTasks.find(t => t.id === depId);
    if (!dependentTask || dependentTask.status !== 'done') {
      unmet.push(dependentTask?.title || `Task (${depId})`);
    }
  }
  
  return unmet;
}

/**
 * Calculate the next occurrence date for a recurring task.
 * @param task - The recurring task
 * @returns Next occurrence date or null if no more occurrences
 */
export function getNextOccurrence(task: Task): Date | null {
  if (!task.isRecurring || !task.recurrenceRule) return null;
  
  const rule = task.recurrenceRule;
  const baseDate = task.dueDate ? parseDate(task.dueDate) : new Date();
  if (!baseDate) return null;
  
  // Check if recurrence has ended
  if (rule.endDate) {
    const endDate = parseDate(rule.endDate);
    if (endDate && baseDate >= endDate) return null;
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
  
  // Check if beyond end date
  if (rule.endDate) {
    const endDate = parseDate(rule.endDate);
    if (endDate && nextDate > endDate) return null;
  }
  
  return nextDate;
}

/**
 * Escape HTML to prevent XSS.
 * @param text - Text to escape
 * @returns Escaped text
 */
export function escapeHtml(text: string): string {
  return String(text)
    .replaceAll('&', '&')
    .replaceAll('<', '<')
    .replaceAll('>', '>')
    .replaceAll('"', '"')
    .replaceAll("'", '&#039;');
}

/**
 * Get badge class for status.
 * @param status - Task status
 * @returns CSS class name
 */
export function badgeClassForStatus(status: Status): string {
  if (status === 'done') return 'ok';
  if (status === 'in-progress') return 'warn';
  return '';
}

/**
 * Get badge class for priority.
 * @param priority - Task priority
 * @returns CSS class name
 */
export function badgeClassForPriority(priority: Priority): string {
  if (priority === 'high') return 'danger';
  if (priority === 'medium') return 'warn';
  return '';
}
