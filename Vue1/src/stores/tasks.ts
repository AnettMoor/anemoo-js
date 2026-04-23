import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/services';
import type { TodoTask, TodoTaskCreate, TodoCategory, TodoCategoryCreate, TodoCategoryEdit, TodoPriority, TodoPriorityCreate, TodoPriorityEdit } from '@/types';

export const useTaskStore = defineStore('tasks', () => {
  // State
  const tasks = ref<TodoTask[]>([]); //an array of task objects
  const categories = ref<TodoCategory[]>([]);
  const priorities = ref<TodoPriority[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const activeTasks = computed(() => tasks.value.filter(t => !t.isArchived));
  const completedTasks = computed(() => tasks.value.filter(t => t.isCompleted));
  const pendingTasks = computed(() => tasks.value.filter(t => !t.isCompleted));
  
  const tasksByCategory = computed(() => {
    const grouped: Record<string, TodoTask[]> = {};
    categories.value.forEach(cat => {
      grouped[cat.id] = tasks.value.filter(t => t.todoCategoryId === cat.id);
    });
    return grouped;
  });

  // Task Actions
  async function fetchTasks(): Promise<void> {
    loading.value = true;
    error.value = null;
    
    try {
      tasks.value = await api.getTodoTasks();
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch tasks';
    } finally {
      loading.value = false;
    }
  }

  async function createTask(task: TodoTaskCreate): Promise<TodoTask | null> {
    loading.value = true;
    error.value = null;
    
    try {
      //call api
      const created = await api.createTodoTask(task);
      tasks.value.push(created);
      return created;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create task';
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function updateTask(id: string, task: TodoTaskCreate): Promise<TodoTask | null> {
    loading.value = true;
    error.value = null;
    
    try {
      const updated = await api.updateTodoTask(id, task);
      const index = tasks.value.findIndex(t => t.id === id);
      if (index !== -1) {
        //replace local task with api response if available, otherwise
        // If API returns 204 No Content (undefined), merge edit data with existing
        tasks.value[index] = updated ?? { ...tasks.value[index], ...task };
      }
      return updated ?? (index !== -1 ? tasks.value[index] : null);
    } catch (e) {
      //if task index is -1 == task not in local state
      error.value = e instanceof Error ? e.message : 'Failed to update task';
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function deleteTask(id: string): Promise<boolean> {
    loading.value = true;
    error.value = null;
    
    try {
      await api.deleteTodoTask(id);
      tasks.value = tasks.value.filter(t => t.id !== id);
      return true;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete task';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function toggleTaskComplete(id: string): Promise<void> {
    const task = tasks.value.find(t => t.id === id);
    if (task) {
      await updateTask(id, { ...task, isCompleted: !task.isCompleted });
    }
  }

  // Category Actions
  async function fetchCategories(): Promise<void> {
    loading.value = true;
    error.value = null;
    
    try {
      categories.value = await api.getTodoCategories();
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch categories';
    } finally {
      loading.value = false;
    }
  }

  async function createCategory(category: TodoCategoryCreate): Promise<TodoCategory | null> {
    loading.value = true; //show loading spinner in ui
    error.value = null; //clear previous error messages
    
    try {
      //call api service (post /api/v1/TodoCategories) to send category data to backend and wait response.
      const created = await api.createTodoCategory(category);
      //add newly created category to local pinia state array so the ui updates
      categories.value.push(created);
      return created;
      //if api fails
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create category';
      return null;
    } finally { //regardless of success or failure
      loading.value = false;
    }
  }

  async function updateCategory(id: string, category: TodoCategoryEdit): Promise<TodoCategory | null> {
    loading.value = true;
    error.value = null;
    
    try {
      const updated = await api.updateTodoCategory(id, category);
      const index = categories.value.findIndex(c => c.id === id);
      if (index !== -1) {
        // If API returns 204 No Content (undefined), merge edit data with existing
        categories.value[index] = updated ?? { ...categories.value[index], ...category };
      }
      return updated ?? (index !== -1 ? categories.value[index] : null);
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to update category';
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function deleteCategory(id: string): Promise<boolean> {
    loading.value = true;
    error.value = null;
    
    try {
      await api.deleteTodoCategory(id);
      categories.value = categories.value.filter(c => c.id !== id);
      return true;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete category';
      return false;
    } finally {
      loading.value = false;
    }
  }

  // Priority Actions
  async function fetchPriorities(): Promise<void> {
    loading.value = true;
    error.value = null;
    
    try {
      priorities.value = await api.getTodoPriorities();
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch priorities';
    } finally {
      loading.value = false;
    }
  }

  async function createPriority(priority: TodoPriorityCreate): Promise<TodoPriority | null> {
    loading.value = true;
    error.value = null;
    
    try {
      const created = await api.createTodoPriority(priority);
      priorities.value.push(created);
      return created;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create priority';
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function updatePriority(id: string, priority: TodoPriorityCreate): Promise<TodoPriority | null> {
    loading.value = true;
    error.value = null;
    
    try {
      // Get existing priority to get appUserId and syncDt
      const existingPriority = priorities.value.find(p => p.id === id);
      if (!existingPriority) {
        throw new Error('Priority not found');
      }
      
      // Create the complete edit object with all required fields
      const priorityEdit: TodoPriorityEdit = {
        id: id,
        appUserId: existingPriority.appUserId,
        priorityName: priority.priorityName,
        prioritySort: priority.prioritySort ?? existingPriority.prioritySort,
        syncDt: existingPriority.syncDt,
        tag: priority.tag
      };
      
      const updated = await api.updateTodoPriority(id, priorityEdit);
      const index = priorities.value.findIndex(p => p.id === id);
      if (index !== -1) {
        //replace priority in local state with api response if available, otherwise
        // If API returns 204 No Content (undefined), merge edit data with existing
        priorities.value[index] = updated ?? { ...existingPriority, ...priorityEdit };
      }
      return updated ?? { ...existingPriority, ...priorityEdit };
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to update priority';
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function deletePriority(id: string): Promise<boolean> {
    loading.value = true;
    error.value = null;
    
    try {
      await api.deleteTodoPriority(id);
      priorities.value = priorities.value.filter(p => p.id !== id);
      return true;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete priority';
      return false;
    } finally {
      loading.value = false;
    }
  }

  // Initialize all data
  async function initialize(): Promise<void> {
    await Promise.all([
      fetchTasks(),
      fetchCategories(),
      fetchPriorities(),
    ]);
  }

  return {
    // State
    tasks,
    categories,
    priorities,
    loading,
    error,
    // Getters
    activeTasks,
    completedTasks,
    pendingTasks,
    tasksByCategory,
    // Task Actions
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    // Category Actions
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    // Priority Actions
    fetchPriorities,
    createPriority,
    updatePriority,
    deletePriority,
    // Initialize
    initialize,
  };
});
