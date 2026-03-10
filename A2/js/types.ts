/*
  types.ts
  Purpose: Type definitions for the Task Manager application.
*/
//defines all data shapes, decares dom element references.Easy to make changes in one place only.
//avoid circular imports, make domain models easier to find, easier debug + changes

//export - makes the type available to other files so they can import it

// Task status options, task can only be one of these 3 string values
export type Status = 'todo' | 'in-progress' | 'done';

// Task priority levels
export type Priority = 'low' | 'medium' | 'high'; // creates an union type with 3 string values. Any variable of type Priority must be one of these 3 values.

// Recurrence frequency options
export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly';

// Recurrence rule for recurring tasks
export interface RecurrenceRule {
  frequency: RecurrenceFrequency; //daily/weekly/monthly
  interval: number; //number=represents all number types:int+float+double
  endDate?: string; //optional enddate for recurrence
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
// data structure for task categories
export interface Category {
  id: string; //required proprety id, must be a string
  name: string; //required proprety name, must be a string
  color: string; //required proprety id, must be a string
  defaultPriority?: Priority; //optional property, if provided must be type of Priority  ('low' | 'medium' | 'high')
}

// Task statistics interface, for the statistics dashboard
export interface TaskStatistics {
  total: number;
  completed: number;
  overdue: number;
  byPriority: Record<Priority, number>; //record-utility type used to describe an object with specific key and value types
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
  valid: boolean; // did validation pass? yes/no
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
// DOM elements come from HTML and get casted to typescript, just the types
export interface DomElements {
  message: HTMLDivElement | null; //union type
  form: HTMLFormElement | null; //null is allowed bcs we will check it later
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
}

// Task Manager API
//interface for the main task manager module
export interface TaskManagerApi {
  init(): void; //initialize manager
  load(): Promise<void>; //load tasks from storage
  render(): void; //render task list to dom
}

// Calendar API
export interface CalendarApi {
  syncViewToInput(): void; //sync caendar view to input field
  open(): void;
  close(): void;
}

// Application dependencies, dependency injection container
// The shape of the appdependecies object, not an actual object, blueprint for the object
export interface AppDependencies {
  dom: DomElements; // required DOM elements
  calendar?: CalendarApi; // optional calendar component
  storage?: StorageApi; // optional storage (has defaults)
}

// Constants, arrays of valid values
export const STATUSES: Status[] = ['todo', 'in-progress', 'done'];
export const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
export const RECURRENCE_FREQUENCIES: RecurrenceFrequency[] = ['daily', 'weekly', 'monthly'];

// Hardcoded categories (like priority - no storage needed)
export const CATEGORIES: Category[] = [
  { id: 'c_work', name: 'Work', color: '#4f6fa8', defaultPriority: 'high' },
  { id: 'c_personal', name: 'Personal', color: '#a24a74', defaultPriority: 'medium' },
  { id: 'c_health', name: 'Health', color: '#2dd4bf', defaultPriority: 'high' },
  { id: 'c_shopping', name: 'Shopping', color: '#f59e0b', defaultPriority: 'low' }
];

// Storage key
export const STORAGE_KEY_TASKS = 'task-manager.tasks.v2';
