// Todo Types - App.Domain.Todo and PublicApi.DTO.v1.Todo

export interface TodoTask {
  id: string;
  taskName: string;
  taskSort: number;
  createdDt: string;
  dueDt: string;
  isCompleted: boolean;
  isArchived: boolean;
  todoCategoryId: string;
  todoPriorityId: string;
  syncDt: string;
}

export interface TodoTaskCreate {
  id?: string;
  taskName: string;
  taskSort?: number;
  createdDt?: string;
  dueDt?: string;
  isCompleted?: boolean;
  isArchived?: boolean;
  todoCategoryId?: string;
  todoPriorityId?: string;
  syncDt?: string;
}

export interface TodoCategory {
  id: string;
  categoryName: string;
  categorySort: number;
  syncDt: string;
  tag?: string;
}

export interface TodoCategoryCreate {
  id?: string;
  categoryName: string;
  categorySort?: number;
  tag?: string;
}

export interface TodoCategoryEdit {
  id: string;
  categoryName: string;
  categorySort: number;
  tag?: string;
  syncDt: string;
}

export interface TodoPriority {
  id: string;
  appUserId: string;
  priorityName: string;
  prioritySort: number;
  syncDt: string;
  tag?: string;
}

export interface TodoPriorityCreate {
  id?: string;
  priorityName: string;
  prioritySort?: number;
  tag?: string;
}

// ListItem Types - App.Domain.ApiKey.SimpleList

export interface ListItem {
  id: string;
  description: string;
  completed: boolean;
}

export interface ListItemCreate {
  id?: string;
  description: string;
  completed?: boolean;
}

// Message Type

export interface Message {
  messages: string[];
}

// Problem Details - Microsoft.AspNetCore.Mvc

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  [key: string]: any;
}
