'use client';

import React, { createContext, useContext, useState, useCallback, useMemo, useRef, ReactNode } from 'react';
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

//create context object-definewhat shape of data can be shared in taskcontect interface
//no logic, no state, no behavior, blueprint ("data goes here")
//returns an object with two properties: context.provider and context.consumer (usecontext hook)
const TaskContext = createContext<TaskContextType | undefined>(undefined);

//MAKE TASK STATE AVAILABLE TO ALL COMPONENTS
//store state via useState, define crud functions, compute derived values
//write everything into TaskContext.Provider value prop
//broadcast via TaskContext.Provider
export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<TodoTask[]>([]);
  const [categories, setCategories] = useState<TodoCategory[]>([]);
  const [priorities, setPriorities] = useState<TodoPriority[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Refs to track latest state for use inside useCallback closures
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;
  const prioritiesRef = useRef(priorities);
  prioritiesRef.current = priorities;

  //useMemo - returns a value that recalculates when dependencies change
  const activeTasks = useMemo(() => tasks.filter(t => !t.isArchived), [tasks]);
  const completedTasks = useMemo(() => tasks.filter(t => t.isCompleted), [tasks]);
  const pendingTasks = useMemo(() => tasks.filter(t => !t.isCompleted), [tasks]);

  // Task Actions
  const fetchTasks = useCallback(async (): Promise<void> => {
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
  }, []); //run once after mount

  const createTask = useCallback(async (task: TodoTaskCreate): Promise<TodoTask | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const created = await api.createTodoTask(task);
      setTasks(prev => [...prev, created]); //update local state immediately with new task
      return created;
    } catch (e) { //on failure set error msg
      setError(e instanceof Error ? e.message : 'Failed to create task');
      return null;
    } finally {
      setLoading(false);
    }
  }, []); //run once after mount

  const updateTask = useCallback(async (id: string, task: TodoTaskCreate): Promise<TodoTask | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const updated = await api.updateTodoTask(id, task);
      let result: TodoTask | null = null;
      setTasks(prev => prev.map(t => {
        if (t.id !== id) return t;
        // If API returns 204 No Content (undefined), merge edit data with existing
        const merged = updated ?? { ...t, ...task } as TodoTask;
        result = merged;
        return merged;
      }));
      return result;
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to update task';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  }, []); //run once after mount

  const deleteTask = useCallback(async (id: string): Promise<boolean> => {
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
  }, []); //run once after mount

  const toggleTaskComplete = useCallback(async (id: string): Promise<void> => {
    const task = tasksRef.current.find(t => t.id === id);
    if (!task) return;

    const toggled = { ...task, isCompleted: !task.isCompleted };

    // Optimistic update
    // ui updates before api call (high freq interaction, low risk failure)
    //bcs its a fast, frequent, single-boolean, easily-reversable action where percieved responsiveness matters most
    //flip ui state immediately, then try api call, if it fails, flip back to original state
    setTasks(prev => prev.map(t => t.id === id ? toggled : t));

    //call api to toggle complete status
    try {
      await api.updateTodoTask(id, toggled);
    } catch {
      // Revert on failure
      setTasks(prev => prev.map(t => t.id === id ? task : t));
    }
  }, []); //run once after mount

  // Category Actions
  const fetchCategories = useCallback(async (): Promise<void> => {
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
  }, []); //run once after mount

  const createCategory = useCallback(async (category: TodoCategoryCreate): Promise<TodoCategory | null> => {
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
  }, []); //run once after mount

  const updateCategory = useCallback(async (id: string, category: TodoCategoryEdit): Promise<TodoCategory | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const updated = await api.updateTodoCategory(id, category);
      let result: TodoCategory | null = null;
      setCategories(prev => prev.map(c => {
        if (c.id !== id) return c;
        // If API returns 204 No Content (undefined), merge edit data with existing
        const merged = updated ?? { ...c, ...category } as TodoCategory;
        result = merged;
        return merged;
      }));
      return result;
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to update category';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteCategory = useCallback(async (id: string): Promise<boolean> => {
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
  }, []); //run once after mount

  // Priority Actions
  const fetchPriorities = useCallback(async (): Promise<void> => {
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
  }, []); //run once after mount

  const createPriority = useCallback(async (priority: TodoPriorityCreate): Promise<TodoPriority | null> => {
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
  }, []); //run once after mount

  const updatePriority = useCallback(async (id: string, priority: TodoPriorityCreate): Promise<TodoPriority | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const existingPriority = prioritiesRef.current.find(p => p.id === id);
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
      let result: TodoPriority | null = null;
      setPriorities(prev => prev.map(p => {
        if (p.id !== id) return p;
        const merged = updated ?? { ...p, ...priorityEdit } as TodoPriority;
        result = merged;
        return merged;
      }));
      return result;
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to update priority';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  }, []); //run once after mount

  const deletePriority = useCallback(async (id: string): Promise<boolean> => {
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
  }, []); //run once after mount

  // Initialize all data
  const initialize = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const [tasksData, categoriesData, prioritiesData] = await Promise.all([
        api.getTodoTasks(),
        api.getTodoCategories(),
        api.getTodoPriorities(),
      ]);
      setTasks(tasksData);
      setCategories(categoriesData);
      setPriorities(prioritiesData);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []); //run once after mount

  //object containg all state and functuions
  //usememo = returns a value that recalculates when dependencies change
  const value = useMemo(() => ({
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
  }), [
    tasks, categories, priorities, loading, error,
    activeTasks, completedTasks, pendingTasks,
    fetchTasks, createTask, updateTask, deleteTask, toggleTaskComplete,
    fetchCategories, createCategory, updateCategory, deleteCategory,
    fetchPriorities, createPriority, updatePriority, deletePriority,
    initialize,
    //rerun when dependencies change, if any of these state or function references change, provide new value to context users
  ]);

  //taskprovider writes to taskcontext, broadcast
  //taskcontext.provider = wrapper around children components, makes value available to all decendants in component tree
  return (
    <TaskContext.Provider value={value}>
      {children} {/*render children components inside provider so they can access context value */}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  //read from nearest taskcontext.provider above
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
