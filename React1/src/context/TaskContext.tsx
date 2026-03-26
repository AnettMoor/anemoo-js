'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { api } from '@/services';
import type { 
  TodoTask, 
  TodoTaskCreate, 
  TodoCategory, 
  TodoCategoryCreate, 
  TodoCategoryEdit, 
  TodoPriority, 
  TodoPriorityCreate, 
  TodoPriorityEdit 
} from '@/types';

interface TaskContextType {
  tasks: TodoTask[];
  categories: TodoCategory[];
  priorities: TodoPriority[];
  loading: boolean;
  error: string | null;
  activeTasks: TodoTask[];
  completedTasks: TodoTask[];
  pendingTasks: TodoTask[];
  fetchTasks: () => Promise<void>;
  createTask: (task: TodoTaskCreate) => Promise<TodoTask | null>;
  updateTask: (id: string, task: TodoTaskCreate) => Promise<TodoTask | null>;
  deleteTask: (id: string) => Promise<boolean>;
  toggleTaskComplete: (id: string) => Promise<void>;
  fetchCategories: () => Promise<void>;
  createCategory: (category: TodoCategoryCreate) => Promise<TodoCategory | null>;
  updateCategory: (id: string, category: TodoCategoryEdit) => Promise<TodoCategory | null>;
  deleteCategory: (id: string) => Promise<boolean>;
  fetchPriorities: () => Promise<void>;
  createPriority: (priority: TodoPriorityCreate) => Promise<TodoPriority | null>;
  updatePriority: (id: string, priority: TodoPriorityCreate) => Promise<TodoPriority | null>;
  deletePriority: (id: string) => Promise<boolean>;
  initialize: () => Promise<void>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<TodoTask[]>([]);
  const [categories, setCategories] = useState<TodoCategory[]>([]);
  const [priorities, setPriorities] = useState<TodoPriority[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeTasks = tasks.filter(t => !t.isArchived);
  const completedTasks = tasks.filter(t => t.isCompleted);
  const pendingTasks = tasks.filter(t => !t.isCompleted);

  // Task Actions
  const fetchTasks = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.getTodoTasks();
      setTasks(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (task: TodoTaskCreate): Promise<TodoTask | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const created = await api.createTodoTask(task);
      setTasks(prev => [...prev, created]);
      return created;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create task');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateTask = async (id: string, task: TodoTaskCreate): Promise<TodoTask | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const updated = await api.updateTodoTask(id, task);
      setTasks(prev => prev.map(t => t.id === id ? updated : t));
      return updated;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update task');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      await api.deleteTodoTask(id);
      setTasks(prev => prev.filter(t => t.id !== id));
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete task');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const toggleTaskComplete = async (id: string): Promise<void> => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      await updateTask(id, { ...task, isCompleted: !task.isCompleted });
    }
  };

  // Category Actions
  const fetchCategories = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.getTodoCategories();
      setCategories(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  };

  const createCategory = async (category: TodoCategoryCreate): Promise<TodoCategory | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const created = await api.createTodoCategory(category);
      setCategories(prev => [...prev, created]);
      return created;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create category');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateCategory = async (id: string, category: TodoCategoryEdit): Promise<TodoCategory | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const updated = await api.updateTodoCategory(id, category);
      setCategories(prev => prev.map(c => c.id === id ? updated : c));
      return updated;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update category');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      await api.deleteTodoCategory(id);
      setCategories(prev => prev.filter(c => c.id !== id));
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete category');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Priority Actions
  const fetchPriorities = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.getTodoPriorities();
      setPriorities(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch priorities');
    } finally {
      setLoading(false);
    }
  };

  const createPriority = async (priority: TodoPriorityCreate): Promise<TodoPriority | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const created = await api.createTodoPriority(priority);
      setPriorities(prev => [...prev, created]);
      return created;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create priority');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updatePriority = async (id: string, priority: TodoPriorityCreate): Promise<TodoPriority | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const existingPriority = priorities.find(p => p.id === id);
      if (!existingPriority) {
        throw new Error('Priority not found');
      }
      
      const priorityEdit: TodoPriorityEdit = {
        id,
        appUserId: existingPriority.appUserId,
        priorityName: priority.priorityName,
        prioritySort: priority.prioritySort ?? existingPriority.prioritySort,
        syncDt: existingPriority.syncDt,
        tag: priority.tag
      };
      
      const updated = await api.updateTodoPriority(id, priorityEdit);
      setPriorities(prev => prev.map(p => p.id === id ? updated : p));
      return updated;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update priority');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deletePriority = async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      await api.deleteTodoPriority(id);
      setPriorities(prev => prev.filter(p => p.id !== id));
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete priority');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Initialize all data
  const initialize = async (): Promise<void> => {
    await Promise.all([
      fetchTasks(),
      fetchCategories(),
      fetchPriorities(),
    ]);
  };

  return (
    <TaskContext.Provider value={{
      tasks,
      categories,
      priorities,
      loading,
      error,
      activeTasks,
      completedTasks,
      pendingTasks,
      fetchTasks,
      createTask,
      updateTask,
      deleteTask,
      toggleTaskComplete,
      fetchCategories,
      createCategory,
      updateCategory,
      deleteCategory,
      fetchPriorities,
      createPriority,
      updatePriority,
      deletePriority,
      initialize,
    }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
