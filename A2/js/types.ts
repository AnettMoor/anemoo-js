/*
  types.ts
  Purpose: Type definitions for the Task Manager application.
*/

// Task status options
export type Status = 'todo' | 'in-progress' | 'done';

// Task priority levels
export type Priority = 'low' | 'medium' | 'high';

// Recurrence frequency options
export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly';

// Recurrence rule for recurring tasks
export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  interval: number;
  endDate?: string;
}

// Main Task interface with all properties
export interface Task {
  id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  dueDate: string | null;
  tags: string[];
  categoryId?: string;
  isRecurring?: boolean;
  recurrenceRule?: RecurrenceRule;
  dependsOn?: string[];
}

// Category interface for organizing tasks
export interface Category {
  id: string;
  name: string;
  color: string;
  defaultPriority?: Priority;
}

// Task statistics interface
export interface TaskStatistics {
  total: number;
  completed: number;
  overdue: number;
  byPriority: Record<Priority, number>;
  byCategory: Record<string, number>;
}

// Form data structure (raw input from form)
export interface TaskFormData {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate: string;
  tags: string;
  categoryId: string;
  isRecurring: boolean;
  recurrenceFrequency: RecurrenceFrequency;
  recurrenceInterval: number;
  recurrenceEndDate: string;
  dependsOn: string[];
}

// Validation result
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// Sort options
export type SortField = 'dueDate' | 'priority' | 'title' | 'status';
export type SortDirection = 'asc' | 'desc';

export interface SortOption {
  field: SortField;
  direction: SortDirection;
}

// Filter options
export interface FilterOptions {
  search: string;
  status: Status | '';
  priority: Priority | '';
  categoryId: string;
}

// Calendar view state
export interface CalendarViewState {
  viewDate: Date;
  selectedDate: Date | null;
}

// DOM Elements interface
export interface DomElements {
  message: HTMLDivElement | null;
  form: HTMLFormElement | null;
  taskId: HTMLInputElement | null;
  title: HTMLInputElement | null;
  description: HTMLTextAreaElement | null;
  status: HTMLSelectElement | null;
  priority: HTMLSelectElement | null;
  dueDate: HTMLInputElement | null;
  tags: HTMLInputElement | null;
  category: HTMLSelectElement | null;
  categoryCustom: HTMLInputElement | null;
  isRecurring: HTMLInputElement | null;
  recurrenceFrequency: HTMLSelectElement | null;
  recurrenceInterval: HTMLInputElement | null;
  recurrenceEndDate: HTMLInputElement | null;
  dependsOn: HTMLInputElement | null;
  saveBtn: HTMLButtonElement | null;
  resetBtn: HTMLButtonElement | null;
  list: HTMLDivElement | null;
  countPill: HTMLDivElement | null;
  search: HTMLInputElement | null;
  filterStatus: HTMLSelectElement | null;
  filterPriority: HTMLSelectElement | null;
  filterCategory: HTMLSelectElement | null;
  sortField: HTMLSelectElement | null;
  sortDirection: HTMLSelectElement | null;
  clearFiltersBtn: HTMLButtonElement | null;
  statsSection: HTMLDivElement | null;
  statsTotal: HTMLSpanElement | null;
  statsCompleted: HTMLSpanElement | null;
  statsOverdue: HTMLSpanElement | null;
  statsByPriority: HTMLUListElement | null;
  statsByCategory: HTMLUListElement | null;
  // Calendar elements
  dueDateBtn: HTMLButtonElement | null;
  calendarPopover: HTMLDivElement | null;
  calPrev: HTMLButtonElement | null;
  calNext: HTMLButtonElement | null;
  calTitle: HTMLDivElement | null;
  calGrid: HTMLDivElement | null;
  calToday: HTMLButtonElement | null;
  calClear: HTMLButtonElement | null;
  dueDatePicker: HTMLDivElement | null;
}

// Storage API
export interface StorageApi {
  getTasks(): Promise<Task[]>;
  saveTasks(tasks: Task[]): Promise<void>;
  addTask(task: Task): Promise<Task>;
  updateTask(task: Task): Promise<Task>;
  deleteTask(id: string): Promise<void>;
  getCategories(): Promise<Category[]>;
  saveCategories(categories: Category[]): Promise<void>;
}

// Task Manager API
export interface TaskManagerApi {
  init(): void;
  load(): Promise<void>;
  render(): void;
}

// Calendar API
export interface CalendarApi {
  syncViewToInput(): void;
  open(): void;
  close(): void;
}

// Application dependencies
export interface AppDependencies {
  dom: DomElements;
  calendar?: CalendarApi;
  storage?: StorageApi;
}

// Constants
export const STATUSES: Status[] = ['todo', 'in-progress', 'done'];
export const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
export const RECURRENCE_FREQUENCIES: RecurrenceFrequency[] = ['daily', 'weekly', 'monthly'];

// Storage keys
export const STORAGE_KEY_TASKS = 'task-manager.tasks.v2';
export const STORAGE_KEY_CATEGORIES = 'task-manager.categories.v1';
